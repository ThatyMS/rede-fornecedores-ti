"""Lê o objeto do contrato e decide se ele é de tecnologia da informação (NLP: TF-IDF com SVM linear).

O modelo já vem treinado em modelo_ti.json: para cada termo, o peso de raridade (idf) e o peso no modelo.
Aqui a conta é refeita só com a biblioteca padrão, para a coleta não depender do scikit-learn.
"""
import json
import math
import re
import unicodedata
from collections import Counter
from pathlib import Path

# fora do escopo do painel, mesmo quando o texto fala em plataforma ou sistema
FORA = re.compile(r"QUALIDADE DE VIDA|BEM.ESTAR|TELEATENDIMENTO|TELEMARKETING|CALL CENTER|CONTACT CENTER|ALMOXARIFADO VIRTUAL")
# câmeras e radar ficam fora, como na base, salvo quando o contrato é de rede, licença ou software
EQUIPAMENTO = re.compile(r"RADAR|CFTV|CIRCUITO (INTERNO|FECHADO)|VIDEO ?-?MONITORAMENTO")
TECNOLOGIA = re.compile(r"INTERNET|SOFTWARE|LICENC|SERVIDOR|REDE (DE DADOS|LOGICA|WIRELESS|LOCAL)|CABEAMENTO|\bLINK|TECNOLOGIA DA INFORMA")
MODELO = json.loads((Path(__file__).parent / "modelo_ti.json").read_text(encoding="utf-8"))


def limpa(texto):
    texto = unicodedata.normalize("NFKD", texto or "").encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", texto).upper().strip()


def nota(objeto):
    """Quanto o texto se parece com um contrato de TI."""
    texto = re.sub(r"^OBJETO:\s*", "", limpa(objeto)).lower()
    palavras = re.findall(r"[a-z]{2,}", texto)
    termos = Counter(palavras + [f"{a} {b}" for a, b in zip(palavras, palavras[1:])])
    soma = tamanho = 0.0
    for termo, vezes in termos.items():
        if termo in MODELO["termos"]:
            idf, peso = MODELO["termos"][termo]
            valor = (1 + math.log(vezes)) * idf
            soma += valor * peso
            tamanho += valor * valor
    return soma / math.sqrt(tamanho) if tamanho else -math.inf


def fora_do_escopo(objeto):
    texto = limpa(objeto)
    return bool(FORA.search(texto) or (EQUIPAMENTO.search(texto) and not TECNOLOGIA.search(texto)))


def eh_ti(objeto):
    return nota(objeto) >= MODELO["corte"] and not fora_do_escopo(objeto)
