"""Os contratos que estão para vencer ainda se parecem com os do treino? Mede com o Evidently.

    python analise/monitora.py

Grava relatorio_mudanca.html e mostra o resumo, com o desempenho do modelo ano a ano.
"""
import json
from pathlib import Path

import pandas as pd
from evidently import DataDefinition, Dataset, Report
from evidently.presets import DataDriftPreset
from sklearn.metrics import roc_auc_score

from renovacao import le_base, preve

PASTA = Path(__file__).parent


def le(nome):
    return pd.read_csv(PASTA / nome, sep=";", decimal=",", encoding="utf-8-sig")


base, atual = le("renovacao_base.csv"), le("renovacao_atual.csv")
X, acabou = base.drop(columns=["ano", "fim_do_prazo", "estatal", "renovou"]), 1 - base.renovou

referencia = X[base.estatal == 0]
variaveis = [c for c in X if referencia[c].nunique() > 1]
categorias = [c for c in variaveis if referencia[c].nunique() == 2]
definicao = DataDefinition(numerical_columns=[c for c in variaveis if c not in categorias], categorical_columns=categorias)


def prepara(dados):
    return Dataset.from_pandas(dados[variaveis].astype({c: str for c in categorias}), definicao)


relatorio = Report([DataDriftPreset()]).run(current_data=prepara(atual), reference_data=prepara(referencia))
relatorio.save_html(str(PASTA / "relatorio_mudanca.html"))

medidas = json.loads(relatorio.json())["metrics"]
mudou = medidas[0]["value"]
print(f"{mudou['count']:.0f} de {len(variaveis)} variáveis mudaram em relação ao treino\n")
for m in sorted(medidas[1:], key=lambda m: -m["value"])[:int(mudou["count"])]:
    print(f"  {m['metric_name'].split('column=')[1].split(',')[0]:32s} {m['value']:.2f}")

chance = preve(le_base())
print("\nano   AUC   não renovaram entre os apontados")
for ano in (2024, 2025, 2026):
    teste = (base.ano == ano) & (base.estatal == 0)
    print(f"{ano}  {roc_auc_score(acabou[teste], chance[teste]):.2f}  {acabou[teste][chance[teste] > 0.5].mean():.0%}")
