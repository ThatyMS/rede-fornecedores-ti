"""O modelo de NLP lê o objeto do contrato melhor que uma lista de palavras?

    pip install -r analise/requirements.txt
    python analise/compara_texto.py

teste_texto.csv tem 66 mil contratos de 2025 e 2026, que não entraram no treino. A resposta certa vem dos itens
comprados: o contrato é de TI quando pelo menos metade do valor está em itens de TI do catálogo oficial.
"""
from pathlib import Path

import numpy as np
import pandas as pd

d = pd.read_csv(Path(__file__).parent / "teste_texto.csv", sep=";", decimal=",", encoding="utf-8-sig")
certo = d.ti_pelos_itens.to_numpy()
regra = d.regra.to_numpy()
modelo = d.nlp.to_numpy()


def mede(certo, marcado):
    acertos = (certo & marcado).sum()
    precisao, alcance = acertos / marcado.sum(), acertos / certo.sum()
    return precisao, alcance, 2 * precisao * alcance / (precisao + alcance)


for nome, marcado in (("lista de palavras", regra), ("NLP", modelo)):
    p, a, f1 = mede(certo, marcado)
    print(f"{nome:18s} precisão {p:.1%} | encontra {a:.1%} | F1 {f1:.3f} | erros {(certo != marcado).sum()}")

sorteio = np.random.default_rng(0)
ganho = []
for _ in range(500):
    i = sorteio.integers(0, len(d), len(d))
    ganho.append(mede(certo[i], modelo[i])[2] - mede(certo[i], regra[i])[2])
print("ganho de F1, intervalo de 95%: {:.3f} a {:.3f}".format(*np.percentile(ganho, [2.5, 97.5])))
