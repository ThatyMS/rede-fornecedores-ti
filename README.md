# Rede de fornecedores da TI federal

Painel 3D que liga fornecedores e ministérios pelos contratos de TI vigentes e recebe os contratos novos do PNCP.

## O que o painel mostra
Cada visão responde a uma pergunta e tem uma forma própria:
- **Rede:** quem fornece TI para quem e de onde vem o valor de cada fornecedor. Tem duas formas: Fluxo e Camadas. No **Fluxo**, cada ponto vale R$ 1 milhão (ou 2, 5 e 10, conforme o tamanho da tela) e viaja do órgão, no anel, até o fornecedor. O monte de pontos é o tamanho do fornecedor, e a cor é o tipo de serviço. Mostra contratos, não pagamentos. As **Camadas** mostram o mesmo dinheiro passando pelo tipo de serviço, em faixas proporcionais ao valor. O Fluxo tem duas leituras: "Quem tem mais valor?" (valor dos contratos) e "Quem atende mais órgãos?" (número de órgãos atendidos).
- **Dependência:** cada órgão é uma esfera de pontos, do tamanho do valor dele. O miolo é a parte que está com o maior fornecedor, e a posição da esquerda para a direita mostra esse percentual; em laranja, passa da metade. A faixa acima de 50% ganha mais espaço, e a altura na tela só evita que as esferas se cubram. "Em jogo" é o que vence em 90 dias com o próprio fornecedor de quem o órgão depende. Os botões respondem a três perguntas. **Quem depende?** mostra os órgãos e o que está em jogo. **E se parar?** simula a parada de um grande fornecedor: os pontos dele caem e cada órgão fica só com o que sobraria. **Há alternativa?** compara os outros fornecedores do mesmo serviço com o principal.
- **Vencimentos:** relógio dos próximos 360 dias, um grau por dia. Hoje fica no topo, cada raio reúne 5 dias e o comprimento é o valor que vence. São três engrenagens encaixadas. A grande é o relógio, com 72 dentes de 5 dias, e o anel do centro enche conforme o ponteiro passa: completo, é tudo o que vence em 360 dias. As outras duas giram com ela e mostram quem fornece o que vence no período e quantos contratos podem não renovar. Os prazos de 30, 90, 180 e 360 dias ficam na borda, cada um com a parte do valor que vence, e um toque muda o período.
- **Mapa:** onde fica cada unidade compradora, pelo cadastro do Compras.gov.br, em 3D. Os pontos formam um relevo: a altura do pico é a parte da cidade. Em **Contratos**, cada ponto é um contrato; em **Valor**, a mesma quantidade de pontos é repartida pela parte de cada cidade no valor. Os pontos mais escuros são só o chão. Cada estado traz a sigla ou o nome com o percentual, e um quadro soma valor e contratos por região. Os arcos saem de Brasília, sede dos órgãos, até a cidade de quem compra. Arrastar gira, tocar num estado entra nele e mostra as cidades.
- **Achados:** abre na fila de decisão, com os dez contratos mais urgentes entre os que vencem em 90 dias. Valor, prazo e dependência valem de 1 a 5 cada, e a soma dá a ordem. Cada contrato mostra o motivo, o critério, a ação e a prova, com link para o Contratos.gov.br. Vigência e valor foram conferidos em 27/12/2026, e os dois já renovados saíram da fila; nas outras abas, os números seguem a base de 11/11/2026. A segunda opção traz os quatro achados com risco, critério (Lei 14.133, COSO e DAMA) e ação. O botão baixa a base.
- **Contratos novos:** o botão no topo abre a lista do que chegou do PNCP depois da base.
- **Desfazer:** clicar de novo no mesmo item, clicar no vazio, apertar Esc ou tocar em Voltar tira o destaque.
- **Apresentar:** dez cenas em pouco mais de dois minutos, cada uma com uma pergunta: quem concentra, em que serviço entra (Camadas), quem está em todo lugar, onde está o dinheiro (valor e contratos), quem depende de um só, o que acontece se Dataprev, Telebras ou Serpro parar, se há alternativa, quando vence (90, 180 e 360 dias), o que decidir primeiro (os quatro primeiros da fila) e o que foi encontrado.

## Como ligar
1. Envie estes arquivos para um repositório no GitHub, mantendo a pasta `.github/workflows`.
2. Em **Settings → Secrets and variables → Actions**, crie o segredo `PORTAL_API_KEY` com a chave do Portal da Transparência. Ela só é usada na conferência.
3. Deixe o repositório público e, em **Settings → Pages → Source**, escolha **GitHub Actions**.
4. Em **Actions → Atualiza a rede → Run workflow**, escreva `2026-11-12` na data inicial e execute. Essa primeira leitura busca tudo o que veio depois da base e pode demorar.

Depois disso, a coleta roda sozinha a cada hora. O endereço do painel aparece em **Settings → Pages**.

## Como a rede se atualiza
| Camada | Frequência |
|---|---|
| Base do Portal da Transparência | Posição de 11/11/2026 |
| Coleta no PNCP pelo GitHub | A cada hora |
| Leitura do PNCP pelo navegador de quem visita | A cada minuto, se o PNCP permitir o acesso |

O topo do painel mostra qual delas está valendo.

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

## Método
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

## Evidências do quarto achado
| Contrato | No Portal | Valor adotado |
|---|---|---|
| 40/2022, Jardim Botânico | Cerca de cem vezes o valor inicial | Valor inicial |
| 18/2022, Ebserh | Cerca de cem vezes o valor inicial | Valor inicial |
| 23/2026, Hospital Júlio Bandeira | Mil vezes a soma dos itens | Soma dos itens |
| 408/2026, UFG | Mil vezes a soma dos itens | Soma dos itens |
| 1/2026, Receita Federal com o Serpro | Ausente | R$ 1,19 bilhão, do termo aditivo no Diário Oficial de 26/10/2026 |

## Limites
- A base é uma posição de 11/11/2026. Contratos que terminam saem da rede, e só o prazo é atualizado pelo PNCP.
- O PNCP cobre só a Lei 14.133/2021.
- Contratos com número repetido no Portal e sem itens que confirmem o objeto ficam fora.
- Privacidade: 66 fornecedores são pessoas com CNPJ individual, e o Portal traz o CPF de alguns. O nome, o CNPJ e o número do contrato deles viram um código, como IND001, e os valores continuam. É pseudonimização: quem comparar valor, unidade e data com o Portal ainda pode chegar à pessoa. A coleta automática grava os novos sem nome e sem CNPJ.
