"""Por que o modelo aponta um contrato? Explica as previsões com SHAP.

    python analise/explica.py

Treina com os prazos até 2025, explica uma amostra dos contratos de 2026 e mostra quanto cada assunto pesou,
em pontos percentuais. A soma das partes com a média do modelo é igual à chance prevista.
"""
from pathlib import Path

import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import ExtraTreesClassifier

ASSUNTOS = {
    "tempo de contrato": ["Anos de contrato", "Já foi renovado", "Prazo anterior foi curto"],
    "histórico do fornecedor": ["Renovações do fornecedor", "Vencimentos do fornecedor"],
    "histórico da unidade": ["Renovações da unidade", "Vencimentos da unidade"],
    "histórico do órgão": ["Renovações do órgão", "Vencimentos do órgão"],
    "histórico desse serviço": ["Renovações do mesmo serviço", "Vencimentos do mesmo serviço"],
    "mês do vencimento": ["Mês do vencimento"],
}
AMOSTRA = 200

base = pd.read_csv(Path(__file__).parent / "renovacao_base.csv", sep=";", decimal=",", encoding="utf-8-sig")
X, acabou = base.drop(columns=["ano", "fim_do_prazo", "estatal", "renovou"]), 1 - base.renovou
ASSUNTOS["tipo de serviço"] = [c for c in X if c not in sum(ASSUNTOS.values(), [])]

treino = base.ano < 2026
modelo = ExtraTreesClassifier(500, min_samples_leaf=4, random_state=42, n_jobs=-1).fit(X[treino], acabou[treino])
amostra = X[~treino & (base.estatal == 0)].sample(AMOSTRA, random_state=1)
chance = modelo.predict_proba(amostra)[:, 1]

explicador = shap.TreeExplainer(modelo)
partes = explicador.shap_values(amostra)[..., 1]
media = explicador.expected_value[1]
if not np.allclose(media + partes.sum(axis=1), chance):
    raise ValueError("a soma das partes não fecha com a previsão")

por_assunto = pd.DataFrame({a: partes[:, [X.columns.get_loc(c) for c in cols]].sum(axis=1) for a, cols in ASSUNTOS.items()})
print(f"média do modelo: {media:.0%} de chance de não renovar\n")
print("peso médio de cada assunto, em pontos percentuais")
print((por_assunto.abs().mean().sort_values(ascending=False) * 100).round(1).to_string())
print("\nnão renovados, por anos de contrato")
print(acabou[base.estatal == 0].groupby(base["Anos de contrato"]).mean().loc[1:5].map("{:.0%}".format).to_string())
