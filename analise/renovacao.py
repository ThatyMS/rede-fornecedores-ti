"""Um contrato contínuo de TI vai ser renovado? Treina e testa o modelo que alimenta a previsão do painel.

    pip install -r analise/requirements.txt
    python analise/renovacao.py

Cada linha de renovacao_base.csv é um fim de prazo de contrato do governo federal, sem nome nem número.
As variáveis só usam o que era conhecido 90 dias antes. O teste imita o uso real: a cada trimestre, o modelo
é treinado de novo só com prazos encerrados 150 dias antes, que são os 90 da antecedência e 60 até o aditivo
aparecer no Portal.
"""
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.metrics import roc_auc_score

FORA = ["ano", "fim_do_prazo", "estatal", "renovou"]
ESPERA = pd.DateOffset(days=150)


def le_base():
    caminho = Path(__file__).parent / "renovacao_base.csv"
    return pd.read_csv(caminho, sep=";", decimal=",", encoding="utf-8-sig", parse_dates=["fim_do_prazo"])


def preve(base, anos=(2024, 2025, 2026)):
    """Chance de não renovar de cada prazo dos anos pedidos, sempre com o modelo treinado no passado."""
    X, acabou, fim = base.drop(columns=FORA), 1 - base.renovou, base.fim_do_prazo
    chance = pd.Series(np.nan, base.index)
    for inicio in (pd.Timestamp(ano, mes, 1) for ano in anos for mes in (1, 4, 7, 10)):
        teste = (fim >= inicio) & (fim < inicio + pd.DateOffset(months=3))
        if teste.any():
            treino = fim < inicio - ESPERA
            modelo = ExtraTreesClassifier(500, min_samples_leaf=4, random_state=42, n_jobs=-1)
            chance[teste] = modelo.fit(X[treino], acabou[treino]).predict_proba(X[teste])[:, 1]
    return chance


if __name__ == "__main__":
    base = le_base()
    acabou, chance = 1 - base.renovou, preve(base)
    for nome, grupo in (("sem as estatais", base.estatal == 0), ("Serpro, Dataprev e Telebras", base.estatal == 1)):
        g = chance.notna() & grupo
        print(f"\n{nome}: {g.sum()} prazos, AUC {roc_auc_score(acabou[g], chance[g]):.2f} (0,50 é sorteio)")
        print(f"  não renovaram, na média: {acabou[g].mean():.0%}")
        for corte in (0.5, 0.6):
            apontados = g & (chance > corte)
            if apontados.sum() > 20:
                print(f"  chance acima de {corte:.0%}: {apontados.sum()} prazos, {acabou[apontados].mean():.0%} não renovaram,"
                      f" {acabou[apontados].sum() / acabou[g].sum():.0%} dos que acabaram")
