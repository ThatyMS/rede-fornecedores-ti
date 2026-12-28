"""Testes dos cálculos e das regras do projeto. Rodar na raiz: python -m unittest discover testes"""
import csv
import datetime as dt
import json
import sys
import unittest
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(RAIZ), str(RAIZ / "painel")]

import coleta  # noqa: E402
import monta  # noqa: E402
from texto_ti import eh_ti  # noqa: E402

BASE = json.loads((RAIZ / "painel" / "base.json").read_text(encoding="utf-8"))
POSICAO = dt.date(2026, 12, 27)  # data das planilhas da pasta analise


def le_csv(nome):
    with open(RAIZ / nome, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f, delimiter=";"))


def numero(x):
    return float(str(x).replace(",", "."))


class Numeros(unittest.TestCase):
    """Refaz os números principais por dois caminhos: a base do painel e a planilha."""

    @classmethod
    def setUpClass(cls):
        dia = (POSICAO - dt.date(2020, 1, 1)).days
        cls.painel = [k for k in BASE["k"] if k[4] >= dia]
        cls.planilha = le_csv("analise/contratos_ti_vigentes.csv")

    def test_total(self):
        soma = sum(numero(c["valor_reais"]) for c in self.planilha)
        no_painel = sum(k[3] for k in self.painel)
        novos = sum(c["v"] for c in BASE["novo"])
        self.assertAlmostEqual(soma, no_painel + novos, delta=1)
        self.assertEqual(len(self.planilha), len(self.painel) + len(BASE["novo"]))

    def test_dependencia(self):
        por_orgao = defaultdict(lambda: defaultdict(float))
        for c in self.planilha:
            por_orgao[c["orgao"]][c["fornecedor"]] += numero(c["valor_reais"])
        minha = {o: max(f.values()) / sum(f.values()) for o, f in por_orgao.items()}
        publicada = {o["orgao"]: numero(o["maior_parte"]) for o in le_csv("analise/orgaos.csv")}
        self.assertEqual(set(minha), set(publicada))
        for orgao, parte in minha.items():
            self.assertAlmostEqual(parte, publicada[orgao], delta=0.002, msg=orgao)

    def test_base_sem_repetidos_e_sem_valor_invalido(self):
        chaves = [k[5] for k in BASE["k"]]
        self.assertEqual(len(chaves), len(set(chaves)))
        self.assertTrue(all(k[3] > 0 for k in self.painel))


class Regras(unittest.TestCase):
    def test_radar_e_camera_nao_sao_ti(self):
        self.assertFalse(eh_ti("IMPLANTAÇÃO DE UMA ESTAÇÃO RADAR SECUNDÁRIO MONOPULSO AUTÔNOMA"))
        self.assertFalse(eh_ti("FORNECIMENTO E INSTALAÇÃO DE UM NOVO SISTEMA DE VÍDEO MONITORAMENTO (SISTEMA CFTV-IP)"))

    def test_ti_continua_ti(self):
        self.assertTrue(eh_ti("AQUISIÇÃO DE LICENÇAS DE SOFTWARE MICROSOFT 365 E SUPORTE TÉCNICO"))
        self.assertTrue(eh_ti("CONTRATAÇÃO DE LINK DE INTERNET DEDICADA E REDE DE DADOS PARA ESTAÇÃO RADAR"))

    def test_fornecedor_individual_fica_sem_nome(self):
        self.assertEqual(coleta.protege("12.345.678 FULANA DE TAL", "12345678000199"), ("Fornecedor individual", ""))
        self.assertEqual(coleta.protege("EMPRESA EXEMPLO LTDA", "1")[0], "EMPRESA EXEMPLO LTDA")

    def test_cpf_sai_do_texto(self):
        self.assertNotIn("111.222.333-44", coleta.sem_cpf("contrato de 111.222.333-44"))


class Site(unittest.TestCase):
    def test_site_igual_a_fonte(self):
        self.assertEqual((RAIZ / "site" / "index.html").read_text(encoding="utf-8"), monta.monta())


if __name__ == "__main__":
    unittest.main()
