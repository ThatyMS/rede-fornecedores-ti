"""Atualiza todo dia a base de contratos federais de TI.

1. PNCP (sem chave): contratos novos ou alterados desde a última execução.
2. Portal da Transparência (com chave): confere os contratos da Fazenda.
3. Grava dados/contratos_ti.csv, dados/conferencia.csv e, para o painel, dados/ao_vivo.json.

A chave vem da variável de ambiente PORTAL_API_KEY. Ela nunca é escrita no código, nos dados ou no log.
"""
import argparse
import csv
import datetime as dt
import json
import os
import re
import sys
import time
from pathlib import Path

import requests

from texto_ti import eh_ti, fora_do_escopo, limpa

PNCP = os.environ.get("PNCP_URL", "https://pncp.gov.br/api/consulta")
PORTAL = os.environ.get("PORTAL_URL", "https://api.portaldatransparencia.gov.br/api-de-dados")
PASTA = Path(os.environ.get("PASTA_DADOS", "dados"))
RAIZ_FAZENDA = "00394460"  # raiz do CNPJ do Ministério da Fazenda, que inclui a Receita Federal
ORGAOS_FAZENDA = ["25000", "25203", "25208", "25801"]  # Ministério, CVM, Susep e Receita
INICIO = dt.date(2026, 11, 12)  # dia seguinte à base do Portal: ponto de partida da primeira leitura
SOBRA = 1  # dias relidos a cada execução, para pegar publicação atrasada
PAUSA = float(os.environ.get("PAUSA", "0.7"))
CAMPOS = ["id", "numero", "ano", "poder", "orgao", "cnpj_orgao", "unidade", "cod_unidade", "uf", "fornecedor", "cnpj_fornecedor",
          "objeto", "valor_inicial", "valor_global", "assinatura", "inicio", "fim", "publicado_em", "atualizado_em"]


class FalhaNaFonte(RuntimeError):
    """A fonte não respondeu como esperado."""


class NaoExiste(FalhaNaFonte):
    """O endereço consultado não existe na fonte."""


def so_numeros(x):
    return re.sub(r"\D", "", str(x or ""))


def busca(sessao, url, params, tentativas=5):
    """Consulta com novas tentativas. Devolve o JSON, ou None quando não há dados (204)."""
    motivo = ""
    for n in range(tentativas):
        try:
            r = sessao.get(url, params=params, timeout=90)
        except requests.RequestException as e:
            motivo = type(e).__name__
        else:
            if r.status_code == 200:
                try:
                    return r.json()
                except ValueError:
                    motivo = "resposta que não é JSON"
            elif r.status_code == 204:
                return None
            elif r.status_code in (404, 405):
                raise NaoExiste(f"{url} respondeu {r.status_code}")
            elif r.status_code == 429 or r.status_code >= 500:
                motivo = f"código {r.status_code}"
            else:
                raise FalhaNaFonte(f"{url} respondeu {r.status_code}: {r.text[:200]}")
        if n < tentativas - 1:
            time.sleep(PAUSA * 4 * 2 ** n)
    raise FalhaNaFonte(f"{url} falhou {tentativas} vezes ({motivo})")


def baixa_dia(sessao, caminho, dia):
    pagina, saida = 1, []
    while True:
        r = busca(sessao, f"{PNCP}{caminho}", {"dataInicial": dia.strftime("%Y%m%d"), "dataFinal": dia.strftime("%Y%m%d"),
                                               "pagina": pagina, "tamanhoPagina": 500})
        lote = (r or {}).get("data") or []
        saida += lote
        total = (r or {}).get("totalPaginas")
        if not lote or (total is not None and pagina >= total) or (total is None and len(lote) < 500):
            return saida
        pagina += 1
        time.sleep(PAUSA)


SOCIEDADE = re.compile(r"LTDA|LIMITADA|\bS\.?\s?/?A\b|EIRELI|S/S|\b(COOPERATIVA|FUNDACAO|ASSOCIACAO|INSTITUTO|SERVICO|EMPRESA|CONSORCIO"
                       r"|SOCIEDADE|CIA|LTD|INC|GMBH)\b")


def protege(nome, cnpj):
    """Empresário individual tem o próprio nome (e às vezes o CPF) na razão social: grava sem nome e sem CNPJ."""
    n = limpa(nome)
    if re.search(r"^\d{2}\.\d{3}\.\d{3}\s|\d{11}|\bCPF\b", n) or not SOCIEDADE.search(n):
        return "Fornecedor individual", ""
    return nome, cnpj


def sem_cpf(texto):
    """Tira CPF escrito dentro do objeto do contrato."""
    return re.sub(r"\d{3}\.\d{3}\.\d{3}-\d{2}|(CPF\D{0,12})\d{11}", lambda m: (m[1] or "") + "[CPF retirado]", texto, flags=re.I)


def linha(c):
    org, uni = c.get("orgaoEntidade") or {}, c.get("unidadeOrgao") or {}
    forn, doc_forn = protege(c.get("nomeRazaoSocialFornecedor"), so_numeros(c.get("niFornecedor")))
    return {"id": c.get("numeroControlePNCP"), "numero": c.get("numeroContratoEmpenho"), "ano": c.get("anoContrato"),
            "poder": org.get("poderId"), "orgao": org.get("razaoSocial"),
            "cnpj_orgao": so_numeros(org.get("cnpj")), "unidade": uni.get("nomeUnidade"), "cod_unidade": uni.get("codigoUnidade"),
            "uf": uni.get("ufSigla"), "fornecedor": forn, "cnpj_fornecedor": doc_forn,
            "objeto": sem_cpf(re.sub(r"\s+", " ", c.get("objetoContrato") or "").strip()), "valor_inicial": c.get("valorInicial"),
            "valor_global": c.get("valorGlobal"), "assinatura": (c.get("dataAssinatura") or "")[:10],
            "inicio": (c.get("dataVigenciaInicio") or "")[:10], "fim": (c.get("dataVigenciaFim") or "")[:10],
            "publicado_em": c.get("dataPublicacaoPncp") or "",
            "atualizado_em": c.get("dataAtualizacaoGlobal") or c.get("dataAtualizacao") or c.get("dataPublicacaoPncp") or ""}


def interessa(c):
    """Contrato (não empenho) do governo federal, com empresa e com objeto de TI."""
    federal = (c.get("orgaoEntidade") or {}).get("esferaId") == "F"
    empenho = "empenho" in ((c.get("tipoContrato") or {}).get("nome") or "").lower()
    return federal and not empenho and c.get("tipoPessoa") == "PJ" and eh_ti(c.get("objetoContrato"))


def le_csv(nome):
    f = PASTA / nome
    if not f.exists():
        return []
    with f.open(encoding="utf-8-sig", newline="") as a:
        return list(csv.DictReader(a, delimiter=";"))


def grava_csv(nome, linhas, campos):
    with (PASTA / nome).open("w", encoding="utf-8-sig", newline="") as a:
        w = csv.DictWriter(a, campos, delimiter=";", extrasaction="ignore")
        w.writeheader()
        w.writerows(linhas)


def valor(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return 0.0


def valor_portal(x):
    """Aceita número ou texto no formato brasileiro (1.234,56)."""
    if isinstance(x, str) and "," in x:
        x = x.replace(".", "").replace(",", ".")
    return valor(x)


def confere_portal(base, chave, hoje):
    """Procura no Portal cada contrato da Fazenda: mesmo fornecedor e mesmo valor inicial, com folga de 1%."""
    alvo = [c for c in base if c["cnpj_orgao"].startswith(RAIZ_FAZENDA)]
    if not alvo:
        return []
    s = requests.Session()
    s.headers.update({"chave-api-dados": chave, "Accept": "application/json"})
    inicio = min((c["assinatura"] for c in alvo if c["assinatura"]), default=str(hoje - dt.timedelta(days=30)))
    a, achados = dt.date.fromisoformat(inicio), {}
    while a <= hoje:
        b = min(a + dt.timedelta(days=29), hoje)
        for org in ORGAOS_FAZENDA:
            pagina = 1
            while True:
                lote = busca(s, f"{PORTAL}/contratos", {"codigoOrgao": org, "dataInicial": a.strftime("%d/%m/%Y"),
                                                       "dataFinal": b.strftime("%d/%m/%Y"), "pagina": pagina}) or []
                for c in lote:
                    f = c.get("fornecedor") or {}
                    doc = so_numeros(f.get("cnpjFormatado") or f.get("cpfFormatado"))
                    achados.setdefault(doc, []).append(valor_portal(c.get("valorInicialCompra")))
                time.sleep(PAUSA)
                if not lote:
                    break
                pagina += 1
        a = b + dt.timedelta(days=1)
    saida = []
    for c in alvo:
        v, doc = valor(c["valor_inicial"]), achados.get(c["cnpj_fornecedor"])
        if not c["cnpj_fornecedor"]:
            r = "fornecedor individual, não conferido"
        elif doc is None:
            r = "não encontrado no Portal"
        elif any(abs(x - v) <= 0.01 * max(v, 1) for x in doc):
            r = "confere"
        else:
            r = "fornecedor encontrado, valor diferente"
        saida.append({**c, "resultado": r, "conferido_em": str(hoje)})
    return saida


def para_o_painel(base, hoje):
    """Contratos vigentes, com os nomes curtos que o painel lê."""
    return [{"id": c["id"], "num": c["numero"], "ano": c["ano"], "cod": c["cod_unidade"], "uf": c["uf"], "poder": c["poder"], "forn": c["fornecedor"],
             "doc": c["cnpj_fornecedor"], "obj": c["objeto"][:300], "v": valor(c["valor_global"]), "ass": c["assinatura"],
             "fim": c["fim"], "pub": c["publicado_em"], "at": c["atualizado_em"]}
            for c in base if c["fim"] >= str(hoje) and valor(c["valor_global"]) >= 1]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--desde", help="AAAA-MM-DD; use só para refazer um período")
    p.add_argument("--teste", action="store_true", help="lê um dia só e mostra o resultado, sem gravar")
    a = p.parse_args()
    PASTA.mkdir(exist_ok=True)
    hoje = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=3)).date()  # horário de Brasília
    marca = PASTA / "estado.json"
    estado = json.loads(marca.read_text("utf-8")) if marca.exists() else {}
    if a.teste:
        dia = hoje - dt.timedelta(days=1)
    elif a.desde:
        dia = dt.date.fromisoformat(a.desde)
    elif estado.get("ultimo_dia"):
        dia = dt.date.fromisoformat(estado["ultimo_dia"]) - dt.timedelta(days=SOBRA)
    else:
        dia = INICIO
    fim = dia if a.teste else hoje

    s = requests.Session()
    s.headers["Accept"] = "application/json"
    caminho, modo = "/v1/contratos/atualizacao", "por data de atualização"
    base = {c["id"]: c for c in le_csv("contratos_ti.csv")}
    lidos = novos = mudados = saiu = 0
    falha, completo = "", dia - dt.timedelta(days=1)
    while dia <= fim:
        try:
            lote = baixa_dia(s, caminho, dia)
        except NaoExiste:
            if caminho == "/v1/contratos":
                raise
            print("AVISO: a consulta por data de atualização não respondeu; usando a data de publicação (não pega alterações).")
            caminho, modo = "/v1/contratos", "por data de publicação"
            continue
        except FalhaNaFonte as e:  # guarda os dias já lidos; a próxima execução continua daqui
            falha = str(e)
            break
        lidos += len(lote)
        for c in lote:
            k = c.get("numeroControlePNCP")
            if not k:
                continue
            if not interessa(c):
                saiu += base.pop(k, None) is not None
                continue
            n = {x: "" if v is None else str(v) for x, v in linha(c).items()}
            if k not in base:
                novos += 1
            elif base[k] != n:
                if n["atualizado_em"] < base[k]["atualizado_em"]:
                    continue
                mudados += 1
            base[k] = n
        print(f"{dia}: {len(lote)} registros lidos", flush=True)
        completo = dia
        dia += dt.timedelta(days=1)
    linhas = sorted((c for c in base.values() if not fora_do_escopo(c["objeto"])), key=lambda c: c["id"])
    print(f"Lidos {lidos}; TI federal: {len(linhas)} na base, {novos} novos, {mudados} alterados, {saiu} retirados.")
    if a.teste:
        for c in linhas[:10]:
            print(" -", c["orgao"], "|", c["fornecedor"], "|", c["valor_global"], "|", c["objeto"][:90])
        return 0
    if falha and lidos == 0:
        raise FalhaNaFonte(falha)
    if lidos == 0:
        raise FalhaNaFonte("o PNCP não devolveu nenhum registro no período; nada foi gravado")

    grava_csv("contratos_ti.csv", linhas, CAMPOS)
    lido = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    (PASTA / "ao_vivo.json").write_text(json.dumps({"lido_em": lido, "consulta": modo, "contratos": para_o_painel(linhas, hoje)},
                                                   ensure_ascii=False), "utf-8")
    novo = {"ultimo_dia": str(completo), "consulta": modo, "conferido_em": estado.get("conferido_em", "")}
    marca.write_text(json.dumps(novo), "utf-8")
    if falha:
        print(f"ERRO: leitura interrompida depois de {completo}: {falha}. Os dias lidos foram gravados.")
        return 2

    chave = os.environ.get("PORTAL_API_KEY", "").strip()
    if not chave:
        print("AVISO: sem PORTAL_API_KEY; a conferência no Portal não foi feita.")
        return 0
    if estado.get("conferido_em") == str(hoje):
        print("Conferência no Portal já feita hoje.")
        return 0
    try:
        conf = confere_portal(linhas, chave, hoje)
    except FalhaNaFonte as e:
        print(f"ERRO na conferência do Portal: {e}. Os dados do PNCP foram gravados.")
        return 2
    grava_csv("conferencia.csv", conf, CAMPOS + ["resultado", "conferido_em"])
    marca.write_text(json.dumps({**novo, "conferido_em": str(hoje)}), "utf-8")
    cont = {}
    for c in conf:
        cont[c["resultado"]] = cont.get(c["resultado"], 0) + 1
    print("Conferência da Fazenda no Portal:", cont or "nenhum contrato da Fazenda na base")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except FalhaNaFonte as e:
        sys.exit(f"ERRO: {e}")
