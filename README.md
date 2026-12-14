## CT32 — Retomada do ciclo completo do Codex

O cenário positivo **MONITOR-CT32** integra criar → consultar → editar → reajustar/publicar → comissionar → conferir **o mesmo contrato**. Ele foi recuperado do CT19 publicado pelo Codex, preservando a divisão Positivos/Negativos do projeto. A Comissão usa um cliente configurável distinto, mas **nunca pode usar um número de contrato diferente do criado no teste**.

A gravação autorizada forneceu Demonstração, B, Prime, Homologado, Lucro Presumido, PARCEIRO, VMARKET, percentual 10 e 2 parcelas. Rótulos de data, células e contrato carregado que não foram identificados com segurança continuam bloqueando a execução até a configuração local. Não há resultado de navegador aprovado ainda.

**Primeiro** `npm run test:gconf:monitor:ciclo:preflight` (somente leitura), **depois** `npm run test:unit`. O comando `npm run test:gconf:monitor:ciclo` exige autorização explícita de gravação e pode criar registros reais em homologação. Instruções completas: [Retomada do ciclo de contratos](docs/retomada-ciclo-contrato-gconf.md).

## Preparação do cadastro positivo integral — Nova licença (MONITOR-CT31)

A gravação demonstrou que Salvar pode exigir **regime tributário do CNPJ**; o banco GCONFWEB comprova o campo obrigatório, mas ainda não a regra completa da interface. O CT31 mapeia **Cadastro, Plugins, Everest 4.0 e FollowUp**, em Prime=N e Prime=S, incluindo a pesquisa **Incluir Empresa**, sem confirmar vínculos e sem salvar. Evidência: `test-results/auditoria-abas-MONITOR-CT31.json`. Execute `npm run test:gconf:monitor:mapa-abas`.

A etapa seguinte será implementar e validar um cenário **positivo de criação completa** com campos aplicáveis, datas, regime, rateio, confirmação e reconsulta. **Ainda não existe evidência de cadastro positivo integral concluído**, portanto não será tratado como aprovado até a execução no navegador.

**Catálogos separados:** [37 CTs Positivos](docs/casos-positivos-gconf.md) e [40 CTs Negativos](docs/casos-negativos-gconf.md). Veja também o [guia de categorização](docs/categorias-positivos-negativos-gconf.md).

## Organização atual — duas categorias GCONF

Os **77 casos GCONF** estão separados por etiquetas BDD em **Positivos (37)** e **Negativos (40)**, sem mover os arquivos dos módulos nem duplicar testes. Entre os positivos, **21 são cadastros com geração de registros** e **15 são consultas/login/navegação** (sem criação). Entre os negativos estão entradas inválidas, rejeições, bloqueios e diagnósticos exploratórios.

**Comandos principais:** `npm run test:gconf:positivos`, `npm run test:gconf:positivos:cadastro`, `npm run test:gconf:positivos:consulta` e `npm run test:gconf:negativos`. Os resultados são separados em `test-results/Positivos/` e `test-results/Negativos/`, inclusive os motivos de ignorados e os diagnósticos de falha.

**Critério de aceite para um cadastro positivo:** ordem estável e registro único por execução, campos visíveis/habilitados aplicáveis (incluindo opcionais), confirmação de sucesso e conferência após reabrir. Os CTs legados que não possuem toda essa evidência ainda exigem complementação; a etiqueta positiva **não significa cobertura integral aprovada**. Nova licença continua em descoberta das regras de regime do CNPJ e campos condicionais. Veja [classificação e pendências](docs/categorias-positivos-negativos-gconf.md).

## Auditoria de regras condicionais — Monitor de Contratos / Nova licença

A descoberta SQL no `GCONFWEB` mostrou **157 licenças**, sendo **2 Prime=S**, ambas com classificação, status e homologação informados; as **155 Prime=N** não têm essas três informações. Essa correlação **não prova** que Prime seja a regra de habilitação da UI.

Foram criados `MONITOR-CT27`–`MONITOR-CT30` para registrar no **formulário novo**, sem Salvar, visibilidade, habilitação, somente leitura e obrigatoriedade antes/depois de Prime. Os CTs percorrem somente as combinações encontradas no banco: Demonstração/ACOM, Locação/ACOM, Venda/ACOM e próprio, Serviços/ACOM. Não capturam `.value` dos campos nem clientes/CNPJs.

Execute **somente a auditoria**: `npm run test:gconf:monitor:auditoria`. Cada CT gera `test-results/auditoria-condicional-MONITOR-CT27.json` (até CT30), inclusive com resultados parciais em caso de falha. O executor visual completo agora tem **4 fases** e começa pela auditoria. A cobertura declarada passa a **75 CTs GCONF (30 do Monitor)**. A validação funcional no navegador ainda é necessária.

## Nova licença — preenchimento integral validável (inventário de 28 controles)

O inventário real `MONITOR-CT18` encontrou **13 controles habilitados** e **15 controles desabilitados**. Entre os habilitados, cinco não estavam nos CTs anteriores: empresa (`lic_cd_empresa`), classificação (`lic_tp_classificacao`), Prime (`lic_fl_prime`), mês de reajuste (`lic_cd_mes_reajuste`) e dia de faturamento (`lic_dd_faturamento`).

**MONITOR-CT24** preenche e confere os 13 controles habilitados. **MONITOR-CT25** repete outra variação e valida calendários segmentados. **MONITOR-CT26** verifica os 15 campos bloqueados (inclusive valores e datas informativas) sem editá-los. São testes de formulário temporário: **nenhum realiza salvamento**.

O executor `npm run test:gconf:monitor:visual` agora roda **3 fases**: primeiro CT24/CT25, depois 9 cenários prioritários adicionais e por fim 15 CTs anteriores. O projeto tem **71 CTs GCONF**, dos quais **26 do Monitor de Contratos**. Os resultados da execução visual dependem do navegador e dos dados reais de homologação.


## Padrão atual de nomenclatura — Monitor de Contratos

A tela se chama **Monitor de Contratos** e possui a ação **Nova licença**. Não existe um menu de navegação separado chamado Licenças. Para facilitar a identificação, os **23 cenários** dessa tela utilizam `MONITOR-CT01` a `MONITOR-CT23`. A ação Nova licença reúne `MONITOR-CT12` a `MONITOR-CT23`; os títulos e evidências indicam **Monitor de Contratos / Nova licença**.

O prefixo anterior `LICENCA-CT01` a `LICENCA-CT12` é histórico. Consulte [equivalência dos IDs](docs/migracao-nomenclatura-monitor-nova-licenca.md). Os comandos atualizados são `npm run test:gconf:monitor:visual` (primeiro 8 preenchimentos e depois 15 anteriores) e `npm run test:gconf:consultas` (agora MONITOR-CT12 e MONITOR-CT14).

# Automação de QA

A suíte web do GCONF usa Playwright, Chromium e Gherkin. O Everloja tem a estrutura inicial de pastas. A suíte de consultas de API é separada.

- [Catálogo de cenários e equivalência com os códigos antigos](docs/cenarios-gconf.md)
- [Padrões para criar e manter os testes web](docs/padroes-automacao.md)
- [Auditoria de regressão, navegação e evidências por CT](docs/auditoria-regressao-gconf-2026-12-12.md)

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| [Automacao/GCONF/Feature/Login/](Automacao/GCONF/Feature/Login) | Um arquivo Gherkin por caso de login |
| [Automacao/GCONF/Feature/Cadastro/](Automacao/GCONF/Feature/Cadastro) | Fluxos do menu Cadastros: Documentos, Sistemas, Aplicativos, Tipos de Serviço e Serviços |
| [Automacao/GCONF/Feature/MonitorContratos/](Automacao/GCONF/Feature/MonitorContratos) | Monitor de Contratos: menu principal, independente de Cadastros |
| [Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/](Automacao/GCONF/Feature/MonitorContratos/Licencas) | Nova licença: botão e formulário da tela Monitor de Contratos (não é outro módulo) |
| [Automacao/GCONF/Steps/](Automacao/GCONF/Steps) | Implementações JavaScript compartilhadas pelos passos de cada funcionalidade |
| [Automacao/GCONF/Recursos/](Automacao/GCONF/Recursos) | Login, localizadores e rotinas reutilizadas no GCONF |
| [Automacao/Everloja/](Automacao/Everloja) | Estrutura inicial do produto |
| [Automacao/testes-api/](Automacao/testes-api) | Suíte separada de consultas de migração ORM |
| [Automacao/Playwright/playwright-automation/](Automacao/Playwright/playwright-automation) | Projeto de exemplo independente da suíte do GCONF |
| [playwright.config.js](playwright.config.js) e [package.json](package.json) | Configuração da suíte web e comandos de execução |
| `.features-gen/`, `test-results/` e `playwright-report/` | Testes gerados, resultados e evidências locais |

## Configurar o GCONF

1. Instale uma versão LTS do Node.js. Na raiz do projeto, rode:

   ~~~shell
   npm ci
   npx playwright install chromium
   ~~~

2. Configure `GCONF_URL`, `GCONF_USUARIO` e `GCONF_SENHA` no terminal ou nos segredos do CI. Para execução local, você pode copiar [dados_acesso.example.json](Automacao/Config_Geral/Variaveis/dados_acesso.example.json) para `dados_acesso.local.json` na mesma pasta e preenchê-lo com o acesso de homologação. As variáveis de ambiente têm prioridade.
3. Use uma conta de teste e um ambiente autorizado. Os cenários de cadastro gravam ou alteram registros. Mantenha credenciais e dados reais fora dos commits, evidências e gravações compartilhadas.

## Executar

| Comando | Resultado |
| --- | --- |
| `npm run test:gconf` | Gera os cenários BDD e roda a suíte do GCONF no Chromium |
| `npm run test:gconf:regressao` | Executa um caso por vez, sem retentativas, e continua a rodada após uma falha |
| `npm run test:gconf:regressao -- --headed` | Mostra o navegador durante a regressão |
| `npm run test:gconf -- --list` | Gera e lista os cenários sem abrir o GCONF |
| `npm run test:gconf:regressao -- --grep "LOGIN-CT01\b"` | Executa apenas o login válido |
| `npm run test:gconf:regressao -- --grep "CADASTRO-CT01\b"` | Executa apenas o cadastro e a exclusão de documentos |
| `npm run test:gconf:regressao -- --grep "CADASTRO-"` | Executa todos os casos de Documentos, Sistemas e Aplicativos |
| `npm run test:gconf:regressao -- --grep "@aplicativos"` | Executa apenas os casos de Aplicativos |

Use sempre a chave completa, como `LOGIN-CT01` ou `CADASTRO-CT01`. Os dois são casos distintos. O padrão `\b` ao fim do filtro delimita o número para selecionar somente o código indicado mesmo quando surgirem números mais longos. A ordem de execução dos casos segue a descoberta dos arquivos e cenários pelo Playwright.

Para rodar as consultas da API, configure `QA_API_URL`, `QA_API_USUARIO` e `QA_API_SENHA` e use `npm run test:api`. O relatório local contém status, tempo e contagem, quando aplicável.

## Revisar uma regressão

Depois de executar a suíte, abra o relatório HTML:

~~~cmd
npx playwright show-report
~~~

- **Relatório HTML.** Em `playwright-report/`, abra o cenário que falhou para ver duração, etapa, mensagem com o esperado e o observado e o print automático, quando disponível.
- **Evidências.** Em `test-results/`, o print e o contexto recebem nomes como `err-CADASTRO-CT07-reabrir-o-formulario-de.png` e `err-CADASTRO-CT07-reabrir-o-formulario-de.md`. Quando não há etapa identificada, o nome usa `execucao`.
- **Resumo.** `test-results/resumo-gconf.md` registra os casos selecionados, resultados, tempos e evidências disponíveis. Preserve a rodada se precisar consultá-la depois de uma nova execução.

Para abrir um card, reúna a chave do caso, a revisão executada, a ação ou campo, o esperado e o observado. Inclua a semente se a falha ocorrer no preenchimento e anexe a evidência depois de revisar seu conteúdo. Se a falha ocorreu após **Salvar**, procure pelo nome do registro de teste antes de repetir o cenário.

Para comparar o tempo automático e manual, use o mesmo recorte de casos. Registre o tempo manual, consulte o tempo automático no resumo e indique quais verificações ainda precisam ser feitas manualmente.

## Repetir a ordem de preenchimento

Documentos, Sistemas e Aplicativos variam a ordem dos campos independentes. Campos com pré-requisitos seguem a sequência exigida pelo formulário. O terminal e o relatório registram cada etapa, a ordem e a semente.

Copie a semente informada na falha. No CMD do Windows, substitua o valor do exemplo abaixo:

~~~cmd
set "GCONF_SEMENTE_ORDEM=4d3a7e82b9f10c66"
npm run test:gconf:regressao -- --grep "CADASTRO-CT01\b"
set "GCONF_SEMENTE_ORDEM="
~~~

A semente reproduz a ordem usando a chave completa do cenário e o grupo de campos. Sementes obtidas antes da mudança para `LOGIN-` e `CADASTRO-` podem produzir outra ordem, pois os identificadores anteriores eram diferentes. Os dados livres, como nomes e preços, continuam sendo gerados a cada nova execução.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>

## Inventário e protocolo de falhas

A branch de robustez contém **53 CTs BDD GCONF** (47 existentes mais 6 variações negativas do Login), além de 6 consultas API independentes. A listagem com `--list` confirma descoberta, não aprovação funcional. A rodada anterior dos 47 CTs resultou em 17 aprovados, 11 falhas e 19 ignorados.

O reporter gera, para cada falha inesperada, um arquivo Markdown identificado por produto, fluxo, CT, tentativa, horário, sufixo único e etapa. Exemplo:

~~~text
GCONF-MonitorContratos-MONITOR-CT09-T01-20261212005220426-a1b2c3-navegar-ate-monitor.md
~~~

O contexto nativo do Playwright é incorporado nesse Markdown. O screenshot, quando disponível, recebe o mesmo nome-base com extensão `.png`. Mesmo se a página fechar antes de produzir um print, o diagnóstico Markdown inclui CT, etapa, resultado e erro. Consultar `test-results/resumo-gconf.md` e `npx playwright show-report`. Segredos conhecidos em variáveis de ambiente são ocultados nos textos, mas revise imagens antes de compartilhá-las.

Para executar sequencialmente, continuar após falhas e mostrar o navegador:

~~~cmd
npm run test:gconf:regressao -- --headed
~~~

Os novos cenários que gravam dados continuam exigindo autorização de homologação. Consulte a [matriz de cobertura e diagnóstico da rodada](docs/auditoria-regressao-gconf-2026-12-12.md) antes de executar todos.

### Testar o protocolo de evidências sem abrir o navegador

```cmd
npm run test:unit
```

O comando cobre geração de Markdown e print com identificação de fluxo e CT, além do caso em que o browser fecha antes da captura. Ele não substitui a execução do GCONF.

### Verificar o mapa de menus

O print da navegação do GCONF confirma que **Monitor de Contratos** fica diretamente no menu principal, fora do submenu **Cadastros**. Seus passos usam `entrarNoMenu()`. Para Licenças, a navegação começa no mesmo Monitor, com arquivos dentro de `MonitorContratos/Licencas`. O comando `npm run test:unit` também verifica essa hierarquia e evita regressão estrutural.

### Executar em câmera lenta (CMD Windows)

O Playwright lê a variável `GCONF_SLOW_MO` em milissegundos. Para acompanhar as interações no navegador sem perder a execução sequencial, o tratamento de falhas e as evidências:

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
set "GCONF_SLOW_MO=800"
npm run test:gconf:regressao -- --headed
```

Sugestões: `400` = discretamente lento, `800` = confortável para acompanhar, `1500` = bastante lento. `0` volta à velocidade normal. Quando `GCONF_SLOW_MO` é maior que zero, o timeout por CT passa de 40 para 180 segundos para acomodar a execução visual. A variável afeta só o CMD aberto; encerre a sessão ou use `set "GCONF_SLOW_MO=0"` para retornar ao padrão. Para um fluxo isolado adicione `--grep "MONITOR-CT"` no final do comando.

## Primeira expansão P0 — 60 CTs GCONF

A branch `qa/implementa-regressao-p0-gconf` acrescenta 7 casos executáveis aos 53 existentes: LOGIN-CT09, LOGIN-CT11, LOGIN-CT17, CADASTRO-CT131, CADASTRO-CT132, CADASTRO-CT133 e DASHBOARD-CT04.

- [Escopo e modo de execução da entrega P0](docs/entrega-regressao-p0-gconf.md)
- [Matriz completa de ampliação](docs/plano-ampliacao-regressiva-gconf.md)
- [Alinhamento da reunião e diretrizes de Thiago Frighetto](docs/alinhamento-reuniao-automacao-web.md)

Para retestes rápidos sem alterar dados de cadastro:

    npm run test:unit
    npm run test:gconf -- --list
    npm run test:gconf:regressao -- --grep "LOGIN-CT09|LOGIN-CT11|LOGIN-CT17|DASHBOARD-CT" --headed

Cadastros dos CT131–133 exigem `GCONF_PERMITIR_GRAVACAO_NOVOS=SIM` em homologação. A pesquisa exata do Dashboard requer `GCONF_DASHBOARD_LICENCA_EXATA`. O teste do Monitor com número inexistente requer `GCONF_MONITOR_NUMERO_INEXISTENTE` validado, pois um número apenas improvável não é evidência.

Para coletar trace ou vídeo **apenas dos casos que falharem**, habilite opcionalmente no mesmo CMD:

    set "GCONF_CAPTURAR_TRACE=SIM"
    set "GCONF_GRAVAR_VIDEO=SIM"

Esses recursos geram arquivos maiores. Por padrão ambos ficam desligados; screenshots e diagnósticos Markdown por CT continuam habilitados em falhas.

**Qualidade:** a listagem e a revisão estática não confirmam aprovação funcional. Consulte a execução Playwright e a evidência por CT antes de integrar na main.

## Diagnóstico do reteste de Documentos e Aplicativos

A branch `qa/corrige-grade-paginada-e-isola-persistencia` trata os quatro CTs pendentes da rodada de 12/12/2026. Leia o [diagnóstico técnico e roteiro de reteste](docs/reteste-paginacao-e-persistencia-gconf-2026-12-12.md).

- **CADASTRO-CT01:** percorre paginação e rolagem da grade MUI; não presume que 25 linhas renderizadas representam todos os registros. Após uma recarga de fallback, reabre Aplicações/Documentos antes de buscar novamente.
- **CADASTRO-CT07 / CT09 / CT10:** mantêm as validações de flags e EVEREST Store. O anexo leve `http-salvar-aplicativo` registra somente métodos e status HTTP observados ao clicar Salvar, sem URLs, payloads ou credenciais. HTTP 2xx não comprova persistência.
- **Qualidade:** `npm run test:unit` também cobre os eventos de escrita e garante que os ouvintes não permaneçam ativos em etapas seguintes.

Execute no CMD de homologação:

    cd /d "%USERPROFILE%\Automacao_Playwright"
    git fetch origin
    git switch qa/corrige-grade-paginada-e-isola-persistencia
    git pull --ff-only origin qa/corrige-grade-paginada-e-isola-persistencia
    npm run test:unit
    npm run test:gconf -- --list
    set "GCONF_SLOW_MO=800"
    set "GCONF_CAPTURAR_TRACE=SIM"
    npm run test:gconf:regressao -- --grep "CADASTRO-CT01|CADASTRO-CT07|CADASTRO-CT09|CADASTRO-CT10" --headed


## Correção da gravação assíncrona e da grade após excluir

A branch `qa/estabiliza-salvamento-grade-gconf` trata as quatro falhas dos CT01, CT07, CT09 e CT10. O Salvar de Aplicativos agora aguarda a **conclusão** das requisições de escrita e um breve período de estabilidade antes de reler a listagem. A reabertura recarrega o módulo para verificar o estado persistido, não somente a memória da tela.

O CT01 de Documentos espera as linhas renderizarem após exclusão, verifica a redução do contador e encontra controles de paginação mesmo quando estão fora da grade MUI. **As asserções originais não foram removidas.** Consulte a [análise técnica e roteiro de execução](docs/correcao-gravacao-assincrona-grade-gconf-2026-12-12.md) para o procedimento de reteste.

## Auditoria de cenários ignorados

O relatório `test-results/resumo-gconf.md` apresenta cada CT ignorado com seu motivo registrado no executor, agrupado por autorização, dados de homologação ou indisponibilidade da interface. Veja [auditoria de 29 skips](docs/auditoria-cenarios-ignorados-gconf.md).

A branch `qa/reduz-skips-e-audita-cobertura-gconf` permite executar `MONITOR-CT12` e `MONITOR-CT14` sem abrir gravação de licenças, pois esses dois cenários apenas pesquisam ou fecham a busca de empresas. A autorização continua obrigatória antes de qualquer passo `Salvar` de licença; não habilite flags de escrita em produção.


### Reteste das consultas de Licenças com progresso no console

Após atualizar para a branch `qa/reduz-skips-e-audita-cobertura-gconf`, execute:

```cmd
npm run test:gconf:consultas
```

O comando executa **somente MONITOR-CT12 e MONITOR-CT14**, de forma sequencial, com navegador invisível e sem atrasos artificiais. Exibe barra de progresso (aprovados, falhas e ignorados) e mensagem de encerramento; registra a saída completa no arquivo `gconf-consultas.log`. **Não habilita permissão de gravação de licenças.**

Para executar em uma janela independente minimizada e poder restaurá-la para acompanhar o progresso:

```cmd
start "Consultas GCONF" /min cmd /c "npm run test:gconf:consultas"
```

O Playwright usa credenciais locais já configuradas no GCONF. Sem acesso de homologação nesse computador, os CTs falharão por falta de credenciais ou conectividade. O comando não faz validação funcional por si só até que a execução real retorne seus resultados.

## Monitor de Contratos — preenchimento prioritário e modo visual

O comando abaixo executa **primeiro oito CTs novos** de inventário/preenchimento dos campos da Nova Licença e filtros do Monitor; depois executa os **15 CTs anteriores**, mesmo que ocorra alguma falha na primeira etapa. O navegador fica visível, a execução é sequencial e a pausa padrão é de três segundos por ação.

```cmd
npm run test:gconf:monitor:visual
```

O executor respeita `GCONF_SLOW_MO` quando definido (0–5000 ms). Não ativa autorizações de gravação: os novos CTs **não clicam em Salvar**. Oito campos gerais conhecidos, três calendários, faturamento, opção Prime e células financeiras com cabeçalho inequívoco são exercitados; campos/abas ainda não mapeados são reportados, não considerados aprovados por suposição. Os testes antigos continuam sujeitos aos pré-requisitos existentes.

As duas fases preservam relatórios separados em `test-results/resumo-monitor-preenchimento.md` e `test-results/resumo-monitor-demais.md`, além de HTMLs independentes. Leia a [matriz de execução prioritária](docs/monitor-preenchimento-prioritario.md).


### Ampliação baseada na gravação original do Playwright

A branch `qa/monitor-campos-datas-valores-codegen` acrescentou **MONITOR-CT21, CT11, CT12 e MONITOR-CT11**, totalizando **23 CTs Monitor/Licenças e 68 GCONF**. Os quatro novos casos desta etapa são incluídos na fase prioritária do mesmo comando `npm run test:gconf:monitor:visual` (8 novos antes dos 15 antigos).

A gravação registra três calendários de Licenças, dia de faturamento, Prime, seleções de mês, empresa, regime tributário e edição de célula formatada como `100,00000`. O último valor **não foi comprovado monetário**; o teste só o edita se o cabeçalho mostrar natureza financeira e se o editor for inequívoco. Caso contrário, falha com inventário em vez de editar dado incerto. Veja [matriz auditada do codegen](docs/matriz-codegen-preenchimento-gconf.md). O codegen original não deve ser commitado porque contém campos sensíveis.
