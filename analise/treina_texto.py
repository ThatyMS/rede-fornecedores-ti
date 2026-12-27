"""Treina o modelo que decide, pelo objeto, se um contrato é de TI e grava modelo_ti.json.

    python analise/treina_texto.py contratos.csv

contratos.csv precisa das colunas objeto, ano e ti (1 ou 0, pelos itens comprados). Os textos não vêm no repositório
porque podem trazer dados pessoais; eles saem das planilhas de contratos e de itens do Portal da Transparência.
Treino de 2019 a 2023, corte escolhido em 2024 e teste de 2025 em diante.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import f1_score
from sklearn.svm import LinearSVC

RAIZ = Path(__file__).parent.parent
sys.path.insert(0, str(RAIZ))
from texto_ti import limpa  # noqa: E402

TERMOS = 5000
d = pd.read_csv(sys.argv[1], sep=";", encoding="utf-8-sig")
d["texto"] = [re.sub(r"[^A-Z]+", " ", re.sub(r"^OBJETO:\s*", "", limpa(t))).strip() for t in d.objeto]
treino, ajuste, teste = d[d.ano.between(2019, 2023)], d[d.ano == 2024], d[d.ano >= 2025]

# primeiro com todos os termos, depois só com os que mais pesam, para o modelo caber no navegador
tudo = TfidfVectorizer(ngram_range=(1, 2), min_df=5, sublinear_tf=True, max_features=120_000)
pesos = LinearSVC(C=0.5).fit(tudo.fit_transform(treino.texto), treino.ti).coef_[0]
vocabulario = sorted(tudo.get_feature_names_out()[np.argsort(-abs(pesos))[:TERMOS]])
vetor = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, vocabulary=vocabulario)
modelo = LinearSVC(C=0.5).fit(vetor.fit_transform(treino.texto), treino.ti)

nota = modelo.decision_function(vetor.transform(ajuste.texto))
corte = max(np.quantile(nota, np.linspace(0.85, 0.98, 261)), key=lambda c: f1_score(ajuste.ti, nota >= c))
print("F1 no teste:", round(f1_score(teste.ti, modelo.decision_function(vetor.transform(teste.texto)) >= corte), 3))

saida = {"corte": round(float(corte - modelo.intercept_[0]), 4),
         "termos": {t: [round(float(i), 2), round(float(p), 2)]
                    for t, i, p in zip(vetor.get_feature_names_out(), vetor.idf_, modelo.coef_[0])}}
(RAIZ / "modelo_ti.json").write_text(json.dumps(saida, separators=(",", ":")), encoding="utf-8")
