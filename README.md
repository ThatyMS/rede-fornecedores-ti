# Rede de fornecedores da TI federal

Painel interativo que mostra de quais fornecedores o governo federal depende em tecnologia, quando os contratos vencem e o que decidir primeiro.

**[Abrir o painel](https://thatyms.github.io/rede-fornecedores-ti/)**

Autora: Tatiane Macêdo ([LinkedIn](https://www.linkedin.com/in/tatianemacedos))

## O que os dados mostram
São 7.521 contratos de TI vigentes, no total de R$ 22,4 bilhões, com 1.769 fornecedores.

- **Concentração:** Dataprev, Telebras e Serpro reúnem 66% do valor.
- **Dependência:** 13 dos 31 órgãos têm mais da metade do valor com um só fornecedor.
- **Vencimentos:** 16% do valor vence em até 90 dias.
- **Localização:** Brasília tem 86% do valor, mas só 22% dos contratos.

## As visões
| Visão | Pergunta |
|---|---|
| Rede | Quem fornece TI para quem, e em que serviço? |
| Mapa | Onde estão o valor e os contratos? |
| Dependência | Quem depende de um só fornecedor, e o que acontece se ele parar? |
| Vencimentos | Quanto vence em 30, 90, 180 e 360 dias? |
| Achados | O que decidir primeiro, com risco, critério, ação e prova oficial? |

Os achados seguem a Lei 14.133/2021, o COSO e o DAMA. O botão **Apresentar** percorre tudo em pouco mais de dois minutos.

## Dados
| Fonte | Uso |
|---|---|
| Portal da Transparência | Base, na posição de 11/11/2026 |
| PNCP | Contratos novos, com coleta programada a cada hora |
| Compras.gov.br | Cidade de cada unidade compradora |

## Modelos
| Uso | Técnica | Resultado no teste |
|---|---|---|
| Separar os contratos novos de TI | NLP (TF-IDF e SVM linear) | Precisão de 92% e alcance de 90%, em 66 mil contratos |
| Apontar contratos que podem não ser renovados | Extra Trees | 71 de cada 100 apontados não foram renovados, contra 30 na média |

O modelo de renovação encontra um em cada cinco dos contratos que acabam e não vale para as estatais. SHAP explica as previsões, Evidently acompanha a mudança nos dados e Bandit verifica a segurança do código.

O cálculo completo, os testes e a lista de arquivos estão em [METODO.md](METODO.md).

## Limites
- O valor é o total do contrato na vigência atual, e não o gasto por ano nem o que foi pago.
- O PNCP cobre só os contratos da Lei 14.133/2021.
- Contratos com número repetido no Portal e sem itens que confirmem o objeto ficam fora.
- Fornecedores com CNPJ individual aparecem com um código no lugar do nome. Quem comparar valor, unidade e data com o Portal ainda pode chegar à pessoa.

## Como reproduzir
1. Copie o repositório e, em **Settings → Pages → Source**, escolha **GitHub Actions**.
2. Em **Actions → Atualiza a rede → Run workflow**, deixe a data vazia e execute. O painel vai ao ar primeiro; a primeira coleta pode passar de uma hora.
3. Opcional: crie o segredo `PORTAL_API_KEY` para comparar os contratos novos da Fazenda com o Portal.
