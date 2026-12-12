# Novos fluxos GCONF — gravação de 11/12/2026

## Fonte e escopo

Origem: gravação Playwright fornecida pelo QA (463 linhas). Os cliques foram utilizados como evidência de **existência de controles**, não como prova de regras de negócio. Nenhuma credencial da gravação foi incorporada aos arquivos.

Foram adicionados **32 cenários independentes**:
- Dashboard: 3 (busca, seleção, ausência e limpeza).
- Tipos de Serviço: 8 (cadastro, persistência, combinação de flags, edição, agendamento, obrigatoriedade e e-mail).
- Serviços: 6 (cadastro, persistência, SSL, banco de dados, descrição e intervalo).
- Monitor de Contratos: 9 (consulta, situações, empresa, número, filtros e período).
- Licenças: 6 (pesquisa de empresas, fechamento sem seleção, obrigatoriedade e usuários negativos).

Os códigos novos usam `DASHBOARD-CTnn`, `CADASTRO-CT14` a `CADASTRO-CT27`, `MONITOR-CTnn` e `LICENCA-CTnn`. A sequência de `CADASTRO-` segue a numeração de Cadastro já existente, evitando colidir com `LOGIN-`.

## Parâmetros de execução

Configurar `GCONF_URL`, `GCONF_USUARIO` e `GCONF_SENHA`, como no README principal.

| Variável | Necessidade |
| --- | --- |
| `GCONF_DASHBOARD_PESQUISA` | Pesquisa positiva com licença existente e autorizada |
| `GCONF_PERMITIR_GRAVACAO_NOVOS=SIM` | Autoriza a execução de novos testes que podem gravar registros |
| `GCONF_EXECUTAR_EXPLORATORIOS=SIM` | Habilita negativos cujas regras esperadas ainda não foram confirmadas |
| `GCONF_PERMITIR_GRAVACAO_LICENCA=SIM` | Consentimento adicional para abrir fluxos de licenças potencialmente sensíveis |
| `GCONF_SERVICO_TIPO` | Nome exato do tipo disponível no combo de Serviços |
| `GCONF_LOG_USUARIO`, `GCONF_LOG_SENHA`, `GCONF_LOG_PORTA`, `GCONF_LOG_BANCO` | Dados autorizados de configuração de log |
| `GCONF_BANCO_CLIENTE`, `GCONF_BANCO_USUARIO`, `GCONF_BANCO_SENHA`, `GCONF_BANCO_NOME`, `GCONF_BANCO_PORTA` | Valores autorizados para testes de vínculo de banco |
| `GCONF_MONITOR_EMPRESA` | Nome exato da entidade na lista do Monitor |
| `GCONF_INTEGRACAO_USUARIO`, `GCONF_INTEGRACAO_SENHA`, `GCONF_INTEGRACAO_ENDPOINT` | Preparação para expandir casos de Integração API |
| `GCONF_LICENCA_CLIENTE`, `GCONF_LICENCA_EMPRESA` | Dados de referência para ampliar licença em homologação |

Valores nunca devem ser commitados. Para evitar criação não intencional, testes com novos cadastros ou edição só seguem após a variável de autorização. Os casos `@exploratorio` são hipóteses de validação e ficam desabilitados por padrão; exigem confirmação do comportamento correto e de dados válidos antes de uma eventual correção do produto.

## Comandos (CMD do Windows)

```cmd
npm ci
npx playwright install chromium
npm run test:gconf -- --list
npm run test:gconf:regressao -- --grep "@dashboard"
npm run test:gconf:regressao -- --grep "@monitor"
npm run test:gconf:regressao -- --grep "@tipos-servico"
npm run test:gconf:regressao -- --grep "@servicos"
npm run test:gconf:regressao -- --grep "@licencas"
```

Primeiro execute apenas a listagem. Depois rode um CT isolado e leia o relatório. Evite regressão completa com cadastros simultâneos até confirmar os localizadores, as regras e os dados de cada formulário. O modo `@exploratorio` precisa de autorização e nunca deve ser tratado automaticamente como defeito confirmado.

## Dinamismo e rastreabilidade

- Identificadores únicos com `crypto.randomInt` ou `randomBytes`, sem reutilização de clientes/contratos conhecidos.
- Campos independentes usam `preencherCamposEmOrdemVariada`, com semente reproduzível `GCONF_SEMENTE_ORDEM`.
- As etapas estão separadas por CT, preservando captura de falha, tempo e prints no reporter existente.
- Após criar, localizar o mesmo cadastro por nome exato; editar apenas o cadastro criado pelo teste.
- Nunca escrever senhas ou conteúdo de tokens nos logs.

## Limites e pontos a confirmar na interface

A gravação **não** comprovou todas as mensagens de erro nem os requisitos de Licenças, de inclusão de empresas e de filtros avançados. Por isso não foi criado um caso que efetivamente salve uma licença completa: depende de identificação inequívoca da empresa, datas e condições contratuais. Também não foi afirmado que os novos cenários passaram no navegador.

Localizadores de componentes dinâmicos (combos MUI, ações de grade e escolha de dias da semana) podem exigir ajuste após a primeira execução. Quando um fluxo falhar, usar primeiro o print, o contexto de erro e a chave do CT para corrigir sem mudar o objetivo da asserção.

A gravação visitou impressão, colunas, filtros avançados, contratos, agendamentos e flags. Suas combinações adicionais permanecem como **backlog de cobertura**: verificar paginação e ordenação, impressão/arquivo, filtros `Contém`, `Igual a`, `Começa com`, `Termina com`, `Está vazio` e `É qualquer um`, operadores `E/OU`, critérios de unicidade, limites numéricos, emails inválidos, horários invertidos, erros de conexão e proteção de dados sensíveis. Novos asserts só devem entrar após regra de negócio confirmada.

## Evidência esperada

Para cada CT: execução do cenário, dados aleatórios não sensíveis, screenshot em falhas e relatório `test-results/resumo-gconf.md`. **Código implementado não equivale a teste aprovado.**

## Correção da hierarquia do menu (evidência de 12/12/2026)

**Monitor de Contratos** está no primeiro nível do menu lateral do GCONF e **não** é um submenu de **Cadastros**. Os 9 cenários `MONITOR-CTxx` e os 6 `LICENCA-CTxx` foram movidos para `Feature/MonitorContratos/` (com `Licencas/` aninhada) e os passos correspondentes para `Steps/MonitorContratos/`. Para os dois fluxos o acesso deve usar `entrarNoMenu(page, 'Monitor de Contratos')`. Consulte `docs/cenarios-gconf.md` e a auditoria de regressão para a rastreabilidade atual.
