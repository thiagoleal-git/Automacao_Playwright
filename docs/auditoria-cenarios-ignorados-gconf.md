# Auditoria dos 29 CTs ignorados — GCONF

## [DESCOBERTA] Base factual

Fonte: execução integral de 60 CTs, arquivo `Texto colado(20261212-020251).txt`.
Resultado observado: **23 aprovados, 8 falharam, 29 ignorados**.

| Grupo | Casos | Quantidade | Causa encontrada no código |
| --- | --- | ---: | --- |
| Aplicativos | CADASTRO-CT131, CT132, CT133 | 3 | `GCONF_PERMITIR_GRAVACAO_NOVOS` diferente de `SIM`, exigido por `permiteGravacao()` nos passos dos três CTs. |
| Serviços | CADASTRO-CT22 a CT27 | 6 | `permiteGravacao()` no Given; também pode faltar configuração segura de serviço/log/banco. |
| Tipos de Serviço | CADASTRO-CT14 a CT21 | 8 | `permiteGravacao()` no Given; alguns CTs ainda exigem credenciais de integração ou habilitação de exploratórios. |
| Licenças | LICENCA-CT01 a CT06 | 6 | `permiteLicenca()` era chamado na navegação/início do formulário e exigia tanto `GCONF_PERMITIR_GRAVACAO_NOVOS=SIM` como `GCONF_PERMITIR_GRAVACAO_LICENCA=SIM`. |
| Dashboard | DASHBOARD-CT01 e CT04 | 2 | Ausência das referências `GCONF_DASHBOARD_PESQUISA` e `GCONF_DASHBOARD_LICENCA_EXATA`. |
| Monitor | MONITOR-CT06 a CT09 | 4 | CT06: entidade de referência; CT07: licença comprovadamente ausente; CT08: botão de filtros identificado semanticamente; CT09: habilitação de exploratórios e campos de data. |
| **Total** | | **29** | |

## [VALIDAÇÃO] Correções desta branch

1. **LICENCA-CT01 e CT03:** são cenários de consulta, sem ação Salvar. Navegação para a tela e abertura da inclusão não precisam mais de permissão para **gravar licenças**. As duas features passaram a ter `@consulta` em vez de `@escrita`. Não afirmar que passaram até execução real.
2. **LICENCA-CT02:** também não salva, mas continua classificado exploratório e exige `GCONF_EXECUTAR_EXPLORATORIOS=SIM`, porque o comportamento de busca curta ainda não foi comprovado.
3. **LICENCA-CT04 a CT06:** continuam exigindo autorização explícita de gravação **no passo que clica em Salvar**, além da flag exploratória. Não aceitar um cenário negativo que possa criar licença real sem permissão.
4. **Relatório da suíte:** `test-results/resumo-gconf.md` agora inclui a seção `CTs ignorados — motivo da execução` com CT, cenário, causa categorizada e justificativa efetivamente registrada como annotation `skip` pelo Playwright. Caso a anotação esteja ausente, o relatório informa `Motivo não disponibilizado pelo executor`, **sem inventar uma causa**.
5. **Console:** exibe distribuição dos skips por categoria ao final; os totais e asserts da regressão original foram preservados.

## [EVIDÊNCIAS ESPERADAS] Sequência segura

**1. Verificar os dois cenários liberados sem habilitar gravação:**

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
git fetch origin
git switch qa/reduz-skips-e-audita-cobertura-gconf
git pull --ff-only origin qa/reduz-skips-e-audita-cobertura-gconf
npm run test:unit
npm run test:gconf:regressao -- --grep "LICENCA-CT01|LICENCA-CT03"
```

**2. Executar novamente a suíte completa em homologação**, com as autorizações atuais preservadas:

```cmd
set "GCONF_SLOW_MO=0"
start "Regressao GCONF" /min cmd /c "npm run test:gconf:background > gconf-execucao.log 2>&1"
```

O novo resumo agrupa os CTs ignorados pelo motivo real. Não transforme `skipped` em `passed`.

## [PRÉ-REQUISITOS] Habilitação deliberada

- Para cadastros: `GCONF_PERMITIR_GRAVACAO_NOVOS=SIM`, **apenas após confirmar homologação e permissão de criar/editar dados sintéticos**. Isso permitirá tentar executar Aplicativos CT131–133, Serviços CT22–27 e Tipos de Serviço CT14–21, mas alguns possuem outros pré-requisitos.
- Para gravação de licenças: adicionalmente `GCONF_PERMITIR_GRAVACAO_LICENCA=SIM`, depois de autorização específica. CT04–06 também exigem `GCONF_EXECUTAR_EXPLORATORIOS=SIM` e executam Salvar com campos inválidos.
- Para referências: `GCONF_DASHBOARD_PESQUISA`, `GCONF_DASHBOARD_LICENCA_EXATA`, `GCONF_MONITOR_EMPRESA` e `GCONF_MONITOR_NUMERO_INEXISTENTE` devem ser preenchidas **com dados reais já verificados no ambiente**. Não fabricar empresa, contrato ou licença.
- Para integrações: conferir variáveis exigidas pelos passos `GCONF_SERVICO_TIPO`, `GCONF_LOG_USUARIO`, `GCONF_LOG_SENHA`, `GCONF_LOG_PORTA`, `GCONF_INTEGRACAO_USUARIO`, `GCONF_INTEGRACAO_SENHA`, e, quando necessário, configuração de banco de homologação.
- **Não habilitar automaticamente todas as flags**. Esses controles protegem gravações que podem criar licenças ou modificar integrações.

## Critérios de aceite da regressão

- 60 CTs **cadastrados** não são 60 CTs **validados**.
- Reportar separadamente: aprovados, falhas, ignorados e motivo de cada ignorado.
- Só considerar um CT aprovado após execução e comparação de resultados observados.
- Verificar restrições funcionais com produto/PO antes de tratar uma falha como comportamento esperado; cenários positivos que falham devem permanecer registrados até sua regra ser esclarecida.
- `main` não alterada; ambiente de homologação ainda não foi executado nesta branch.
