# Rede de fornecedores da TI federal

Painel interativo que mostra de quais fornecedores o governo federal depende em tecnologia, quando os contratos vencem e o que decidir primeiro.

**[Abrir o painel](https://thatyms.github.io/rede-fornecedores-ti/)**

[![Painel com Serpro, Dataprev e Telebras no centro e os órgãos em volta](imagens/painel.jpg)](https://thatyms.github.io/rede-fornecedores-ti/)

## Por que importa
Se um fornecedor dominante parar, ou se um contrato vencer sem decisão, o serviço público que depende dele fica em risco. O painel mostra onde esse risco está, para que a decisão venha antes do prazo.

## O que os dados mostram
*Posição de 27/12/2026. O painel se atualiza sozinho e pode mostrar números mais recentes.*

São 8.182 contratos de TI vigentes, no total de R$ 25,4 bilhões, com 1.896 fornecedores.

- **Concentração:** Serpro, Dataprev e Telebras reúnem 67% do valor.
- **Dependência:** 14 dos 32 órgãos têm mais da metade do valor com um só fornecedor.
- **Vencimentos:** 14% do valor vence em até 90 dias.
- **Localização:** Brasília tem 86% do valor, mas só 22% dos contratos.

## O que eu fiz
Defini as perguntas e os critérios de auditoria, tratei as bases públicas e montei os modelos, o painel e a atualização automática, com apoio de IA.

- **Dados:** cruzei o Portal da Transparência, o PNCP e o Compras.gov.br, e corrigi valores errados na origem.
- **Auditoria:** cada achado traz risco, critério (Lei 14.133/2021, COSO e DAMA) e ação, e cada contrato da fila de decisão traz a prova oficial.
- **Automação:** a coleta dos contratos novos está programada para rodar a cada hora, no GitHub Actions.

## O que cada tela responde
| Tela | Pergunta |
|---|---|
| Rede | Quem fornece TI para quem, e em que serviço? |
| Mapa | Onde estão o valor e os contratos? |
| Dependência | Quem depende de um só fornecedor, e o que acontece se ele parar? |
| Vencimentos | Quanto vence em 30, 90, 180 e 360 dias? |
| Achados | O que decidir primeiro? |

O botão **Apresentar** percorre tudo em pouco mais de dois minutos.

## Os modelos
| O que faz | Resultado no teste | Técnica |
|---|---|---|
| Lê a descrição do contrato novo e decide se é de TI | Acerta 92% dos que aponta e encontra 90% dos que existem | NLP com TF-IDF e SVM |
| Aponta contratos que podem não ser renovados | De cada 100 apontados, 71 não foram renovados; na média geral, são 30 | Extra Trees |

O segundo modelo encontra só um em cada cinco dos contratos que acabam e não serve para as estatais. O projeto também mostra os motivos de cada previsão (SHAP), acompanha a mudança nos dados (Evidently) e verifica a segurança do código (Bandit).

## Limites
- O valor é o total do contrato na vigência atual, e não o gasto por ano nem o que foi pago.
- A base é do Portal da Transparência, na posição de 11/11/2026. Depois dela, entram os contratos novos e os prazos prorrogados que estão no PNCP; o valor dos contratos antigos não muda.
- Os contratos novos são classificados pelo modelo, sem leitura humana.
- O PNCP cobre só os contratos da Lei 14.133/2021.
- Fornecedores com CNPJ individual aparecem com um código no lugar do nome. Quem comparar valor, unidade e data com o Portal ainda pode chegar à pessoa.

## Saiba mais
Cálculos, testes, lista de arquivos e como reproduzir: [METODO.md](METODO.md).

**Tatiane Macêdo** · [LinkedIn](https://www.linkedin.com/in/tatianemacedos) · [GitHub](https://github.com/ThatyMS)
