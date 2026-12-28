# Método e evidências

Detalhe técnico do painel. O resumo está no [README](README.md). As planilhas da pasta `analise` seguem a base de 11/11/2026, só com os contratos vigentes em 27/12/2026, antes da primeira coleta no PNCP. Por isso, trazem números menores que os do painel.

## Cálculos e modelos
- **Base:** contratos de TI vigentes do Poder Executivo federal. Os 170 maiores foram lidos um a um; os demais são separados pela descrição dos itens comprados.
- **NLP nos contratos novos:** o PNCP traz o objeto, mas não os itens. Um modelo de texto (TF-IDF de palavras e pares, com SVM linear) lê o objeto e decide se é TI. Treino em 134 mil contratos de 2019 a 2023, corte escolhido em 2024 e teste em 66 mil de 2025 e 2026. A resposta certa vem dos itens. Resultado: precisão de 92% e alcance de 90%, contra 86% e 86% da lista de palavras usada antes. Os erros caíram de 1.403 para 870.
- **Valor:** total do contrato na vigência atual, e não o gasto por ano.
- **Dependência:** parte do valor de cada órgão com o maior fornecedor dele. Acima de 50%, o órgão depende de um só.
- **Alternativa:** em cada tipo de serviço, o menor valor entre o que o principal tem e o que os outros somam no órgão, dividido pelo total do principal. É um sinal de continuidade, não prova que os outros poderiam assumir.
- **Alcance:** número de órgãos atendidos pelo fornecedor (centralidade de grau).
- **HHI:** concentração de 0 a 10.000. Acima de 2.500 é alta, pela referência do Cade.
- **Estatais:** Serpro e Dataprev são empresas públicas, e a Telebras é uma sociedade de economia mista. A Lei 14.133, art. 75, IX, permite contratar sem licitação entidade pública criada para esse fim, com preço compatível com o de mercado.
- **Previsão de renovação:** Extra Trees, testado em 2024, 2025 e 2026 como no uso real: treino refeito a cada trimestre, só com prazos encerrados 150 dias antes. De cada 100 contratos apontados, 71 não foram renovados, contra 30 na média. Quanto maior a chance, maior o acerto: acima de 60%, 77 não foram renovados (379 casos, intervalo de 95% de 73 a 82). A chance mostrada é cautelosa: entre os contratos marcados com 60% a 70%, 76% acabaram. Encontra um em cada cinco dos que acabam. Não vale para as estatais (AUC de 0,55, quase um sorteio). Feita em 26/12/2026.

## Auditoria da IA e do código
| Ferramenta | Pergunta | Resultado em 26/12/2026 |
|---|---|---|
| SHAP | Por que o modelo aponta um contrato? | O tempo de contrato é o que mais pesa. Com 5 anos, 66% não são renovados; de 2 a 4 anos, de 21% a 26% |
| Evidently | Os dados de hoje ainda se parecem com os do treino? | Não totalmente: 10 de 19 variáveis mudaram. Parte vem do tempo, porque os históricos só crescem e o mês depende da época |
| Bandit | O código Python tem falhas de segurança? | Nenhuma |

O acerto entre os apontados foi de 75% em 2024, 70% em 2025 e 70% em 2026. Também foram testados LightGBM, Random Forest, o texto do objeto, a modalidade, o valor inicial e os aditivos anteriores. A melhor combinação ganhou só 1 ponto em 2026, dentro da margem de erro, e o modelo foi mantido. Tirar as variáveis que mais mudaram não melhorou o resultado, então o caminho é treinar de novo com dados recentes, a cada seis meses. O arquivo `renovacao_atual.csv` é de 26/12/2026: o acompanhamento só vale se ele for atualizado junto com a base.

## Valores corrigidos na base
Cinco contratos tinham valor errado ou ausente no Portal.

| Contrato | No Portal | Valor adotado |
|---|---|---|
| 40/2022, Jardim Botânico | Cerca de cem vezes o valor inicial | Valor inicial |
| 18/2022, Ebserh | Cerca de cem vezes o valor inicial | Valor inicial |
| 23/2026, Hospital Júlio Bandeira | Mil vezes a soma dos itens | Soma dos itens |
| 408/2026, UFG | Mil vezes a soma dos itens | Soma dos itens |
| 1/2026, Receita Federal com o Serpro | Ausente | R$ 1,19 bilhão, do termo aditivo no Diário Oficial de 26/10/2026 |

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `site/index.html` | O painel |
| `analise/rede.py` | Centralidade e HHI com NetworkX, a partir da base |
| `analise/contratos_ti_vigentes.csv` | Base do painel, só com contratos vigentes em 27/12/2026 |
| `analise/orgaos.csv` e `analise/fornecedores.csv` | Resultado do `rede.py`: dependência, HHI e alcance em 27/12/2026 |
| `analise/renovacao.py` | Treino e teste do modelo de renovação, com scikit-learn |
| `analise/explica.py` | Motivos das previsões, com SHAP |
| `analise/monitora.py` e `renovacao_atual.csv` | Mudança nos dados e desempenho por ano, com Evidently |
| `.github/workflows/auditoria.yml` | Roda Bandit, Evidently e SHAP a cada mudança e todo mês |
| `analise/renovacao_base.csv` | 14 mil prazos de contratos, sem nome nem número |
| `.github/workflows/atualiza.yml` | Coleta de hora em hora e envio do painel para o endereço público |
| `coleta.py` | Coleta no PNCP e conferência no Portal |
| `texto_ti.py` e `modelo_ti.json` | Modelo de NLP que lê o objeto e decide se o contrato é de TI |
| `analise/compara_texto.py` e `teste_texto.csv` | Comparação do NLP com a lista de palavras, em 66 mil contratos |
| `analise/treina_texto.py` | Treino do modelo de NLP |
| `dados/contratos_ti.csv` | Contratos coletados |
| `dados/conferencia.csv` | Contratos da Fazenda comparados com o Portal, uma vez por dia |

Contratos com número repetido no Portal e sem itens que confirmem o objeto ficam fora.

## Como reproduzir
1. Copie o repositório e, em **Settings → Pages → Source**, escolha **GitHub Actions**.
2. Em **Actions → Atualiza a rede → Run workflow**, deixe a data vazia e execute. O painel vai ao ar primeiro; a primeira coleta pode passar de uma hora.
3. Opcional: crie o segredo `PORTAL_API_KEY` para comparar os contratos novos da Fazenda com o Portal.
