"""Centralidade e concentração da rede de fornecedores de TI, a partir da base do painel.

    pip install -r analise/requirements.txt
    python analise/rede.py
"""
from pathlib import Path

import networkx as nx
import pandas as pd

AQUI = Path(__file__).parent
base = pd.read_csv(AQUI / "contratos_ti_vigentes.csv", sep=";", decimal=",", dtype={"cnpj_raiz": str})
base["id"] = base.cnpj_raiz  # fornecedores individuais trazem um código, como IND001
nome = base.drop_duplicates("id").set_index("id").fornecedor
total = base.valor_reais.sum()

# rede com dois tipos de ponto: fornecedor e órgão, ligados quando há contrato vigente
pares = base.groupby(["id", "orgao"]).valor_reais.sum().reset_index()
G = nx.Graph()
G.add_nodes_from(pares.id, tipo="fornecedor")
G.add_nodes_from(pares.orgao, tipo="orgao")
G.add_edges_from(pares[["id", "orgao"]].itertuples(index=False))

inter = nx.betweenness_centrality(G)
valor = base.groupby("id").valor_reais.sum()
f = pd.DataFrame({
    "fornecedor": nome,
    "orgaos": {i: G.degree(i) for i in nome.index},
    "orgaos_acima_1_milhao": pares[pares.valor_reais > 1e6].groupby("id").orgao.nunique(),
    "intermediacao": {i: inter[i] for i in nome.index},
    "parte_do_valor": valor / total,
}).fillna({"orgaos_acima_1_milhao": 0}).sort_values(["orgaos", "parte_do_valor"], ascending=False)

# HHI de cada órgão: soma dos quadrados das partes, de 0 a 10.000
parte = pares.valor_reais / pares.groupby("orgao").valor_reais.transform("sum")
o = pd.DataFrame({
    "contratos": base.groupby("orgao").size(),
    "maior_parte": parte.groupby(pares.orgao).max(),
    "hhi": (parte ** 2).groupby(pares.orgao).sum() * 1e4,
}).sort_values("hhi", ascending=False)

f.round(4).to_csv(AQUI / "fornecedores.csv", sep=";", decimal=",", index=False)
o.round(4).to_csv(AQUI / "orgaos.csv", sep=";", decimal=",")
print(f.head(8).round(4).to_string(index=False))
print(f"\nHHI acima de 2.500: {(o.hhi > 2500).sum()} de {len(o)} órgãos; com 10 contratos ou mais: {((o.hhi > 2500) & (o.contratos >= 10)).sum()}")
print(f"Alcance e intermediação, correlação de Spearman: {f.orgaos.corr(f.intermediacao, method='spearman'):.2f}")
