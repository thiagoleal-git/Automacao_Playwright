# Entrega 01 — regressão prioritária P0 do GCONF

**Branch:** qa/implementa-regressao-p0-gconf. Base: qa/corrige-hierarquia-menu-gconf.

## Código implementado

| CT | Validação |
| --- | --- |
| LOGIN-CT09 | Entrar por Enter; verificar menu após autenticação. |
| LOGIN-CT11 | Capturar rota real autenticada e tentar abri-la em novo contexto anônimo. |
| LOGIN-CT17 | Atualizar a página e verificar sessão e menu preservados. |
| CADASTRO-CT131 | Descrição obrigatória vazia, correção e persistência. |
| CADASTRO-CT132 | Sigla obrigatória vazia, correção e persistência. |
| CADASTRO-CT133 | Descartar edição, verificar registro original após reabrir. |
| DASHBOARD-CT04 | Selecionar licença de referência inequívoca, conferir rótulo e detalhes. |

## Fortalecimento de casos anteriores

- DASHBOARD-CT02 agora exige o estado explícito de ausência de resultados do MUI Autocomplete, não só uma lista vazia prematuramente.
- MONITOR-CT02 a CT05 conferem a situação das linhas visíveis. Se não há registros, ficam inconclusivos em vez de serem aprovados.
- MONITOR-CT06 confere empresa/cliente/entidade nas linhas visíveis com referência da homologação.
- MONITOR-CT07 exige GCONF_MONITOR_NUMERO_INEXISTENTE confirmado, sem inventar um número improvável.
- A validação de campo obrigatório exige erro específico daquele campo; outra mensagem genérica não basta.
- Seletores compartilhados exigem um único alvo. A seed da ordem de preenchimento é anotada; o diagnóstico registra logs recentes, ocultando segredos conhecidos.

## Segurança, dados e execução

Os novos CTs CADASTRO-CT131, CT132 e CT133 criam aplicativos artificiais, exigindo GCONF_PERMITIR_GRAVACAO_NOVOS=SIM em homologação. Os testes financeiros, licenças e alterações contratuais permanecem no plano; não executar contra dados reais ou sem baseline.

### Preparação em CMD

    cd /d "%USERPROFILE%\Automacao_Playwright"
    git fetch origin
    git switch qa/implementa-regressao-p0-gconf
    git pull --ff-only origin qa/implementa-regressao-p0-gconf
    npm ci
    npm run test:unit
    npm run test:gconf -- --list

### Autenticação e Dashboard, com navegador visível

    set "GCONF_SLOW_MO=800"
    npm run test:gconf:regressao -- --grep "LOGIN-CT09|LOGIN-CT11|LOGIN-CT17|DASHBOARD-CT" --headed

### Cadastros sintéticos autorizados

    set "GCONF_PERMITIR_GRAVACAO_NOVOS=SIM"
    npm run test:gconf:regressao -- --grep "CADASTRO-CT131|CADASTRO-CT132|CADASTRO-CT133" --headed

Consultar o relatório `test-results/resumo-gconf.md` e o HTML. `--list` e os testes unitários não comprovam comportamento funcional.

## Limites a conferir no GCONF

- As colunas e o resultado sem registros do Monitor exigem confirmação visual; a validação atual abrange linhas renderizadas, não paginação completa.
- O Dashboard usa o estado de ausência de opções do MUI; se a versão de homologação implementar outro controle, mapear o estado verdadeiro antes de alterar o teste.
- As falhas anteriores das flags Listar e dos textos EVEREST Store não foram silenciadas.
- As diretrizes da reunião orientam a próxima etapa: dependências, Tab/Shift+Tab, interações de contratos e cálculos sob fixtures e autorização.

## Critérios para concluir

Identificação única de todos os CTs, Gherkin válido, testes unitários, execução Playwright, screenshot/erro por CT e ausência de falsos positivos. Código versionado não é teste aprovado.
