# Reteste da regressão completa GCONF — 12/12/2026

## [DESCOBERTA] Resultado da execução em segundo plano

Fonte: arquivo `Texto colado(20261212-015504).txt`, 470 linhas, enviado pelo QA.

- **60 CTs reconhecidos:** 23 aprovados, 8 falharam e 29 foram ignorados.
- A execução foi iniciada na branch **`qa/corrige-grade-paginada-e-isola-persistencia`**. Portanto **não incluiu** as correções posteriores da branch `qa/estabiliza-salvamento-grade-gconf` que aguardam a finalização das requisições HTTP e a atualização de grade.
- O comando utilizou **quatro workers simultâneos**. Esse paralelismo pode gerar concorrência em fluxos que criam, editam ou excluem dados; não deve ser o padrão seguro para a regressão completa com cadastros.

| CT | Evidência do log | Tratamento |
| --- | --- | --- |
| CADASTRO-CT01 | Grade informou 31 registros mas varredura observou 0 linhas após exclusões | Retestar a versão posterior com espera pela renderização e paginação fora da grade; não afirmar ausência ou exclusão concluída enquanto a grade não carregar. |
| CADASTRO-CT07 / CT09 | Flag `Listar` marcada antes de salvar e desmarcada após reabrir | Retestar com espera de **duas gravações POST finalizadas** e recarga da listagem; não reduzir a asserção de persistência. |
| CADASTRO-CT10 | EVEREST Store voltou ao título/texto antigos após Salvar | Mesmo protocolo de concluir gravação e recarregar; sem evidência de backend, não presumir causa. |
| MONITOR-CT02/03/04/05 | Colunas `Situação` **e** `Status Licença` correspondiam ao regex de status | Corrigido: comparação específica por `^situacao$` sobre o cabeçalho normalizado. |
| MONITOR-CT06 | Ainda não executado por falta de entidade configurada | Corrigido preventivamente: coluna exata `Entidade` em vez de regex ampla que também inclui `Cliente Principal`. |

## [VALIDAÇÃO] Mudanças desta branch

A branch `qa/corrige-oraculo-monitor-e-regressao-headless` nasce da **última branch corrigida** (`qa/estabiliza-salvamento-grade-gconf`), não da antiga usada no log.

1. `Automacao/GCONF/Steps/MonitorContratos/monitor_contratos.steps.js`: seleção inequívoca de `Situação` e `Entidade`. Mantida a comparação por valores de cada linha: o CT falhará caso o conteúdo não corresponda.
2. `Automacao/GCONF/TestesUnitarios/oraculos-grade.test.js`: nova validação com os **24 cabeçalhos reais da grade** apresentados no log, demonstrando que `Situação` tem índice 2 e `Entidade` índice 7.
3. `package.json`: comando `npm run test:gconf:background` executa a regressão completa em modo headless e **um worker**, sem interrupção nas falhas; a velocidade normal é controlada por `GCONF_SLOW_MO=0`. O script não ignora CTs deliberadamente — cenários sem dados ou permissões permanecem ignorados pelos próprios pré-requisitos.

## [EVIDÊNCIAS ESPERADAS] Execução recomendada

Atualize o repositório local e execute primeiro o teste unitário:

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
git fetch origin
git switch qa/corrige-oraculo-monitor-e-regressao-headless
git pull --ff-only origin qa/corrige-oraculo-monitor-e-regressao-headless
npm run test:unit
npm run test:gconf -- --list
```

Para **retestar diretamente os oito CTs que falharam**, em velocidade normal e sem navegador visível:

```cmd
set "GCONF_SLOW_MO=0"
npm run test:gconf:regressao -- --grep "CADASTRO-CT01|CADASTRO-CT07|CADASTRO-CT09|CADASTRO-CT10|MONITOR-CT02|MONITOR-CT03|MONITOR-CT04|MONITOR-CT05"
```

Para a regressão completa em **processo separado e minimizado**, sem `--workers=4`:

```cmd
set "GCONF_SLOW_MO=0"
set "GCONF_GRAVAR_VIDEO=NAO"
start "Regressao GCONF" /min cmd /c "npm run test:gconf:background > gconf-execucao.log 2>&1"
```

A execução fica numa janela de CMD minimizada. Para verificar a conclusão, use outro CMD:

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
powershell -NoProfile -Command "Get-Content .\gconf-execucao.log -Tail 35 -Wait"
```

**Observação:** o `Get-Content -Wait` fica acompanhando o log até ser interrompido com Ctrl+C, mesmo depois que os testes terminarem. O relatório HTML é aberto com `npx playwright show-report` após o processo concluir.

## Limites

- O log fornecido comprova **falhas na branch antiga**, não defeitos já confirmados na versão nova.
- Não é possível corrigir o backend do GCONF por meio do repositório de automação. Após o reteste, divergências remanescentes devem ser investigadas com prints, trace e dados autorizados.
- Não executar suítes mutáveis contra ambiente produtivo. Manter dados sintéticos, autorização e limpeza de homologação.
- A `main` do repositório permanece inalterada.
