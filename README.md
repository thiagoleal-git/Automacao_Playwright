# Automação de QA

A suíte web do GCONF usa Playwright, Chromium e Gherkin. O Everloja tem a estrutura inicial de pastas. A suíte de consultas de API é separada.

- [Catálogo de cenários e equivalência com os códigos antigos](docs/cenarios-gconf.md)
- [Padrões para criar e manter os testes web](docs/padroes-automacao.md)

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| [Automacao/GCONF/Feature/Login/](Automacao/GCONF/Feature/Login) | Um arquivo Gherkin por caso de login |
| [Automacao/GCONF/Feature/Dashboard/](Automacao/GCONF/Feature/Dashboard) | Um arquivo Gherkin por caso de Dashboard |
| [Automacao/GCONF/Feature/Cadastro/](Automacao/GCONF/Feature/Cadastro) | Um arquivo Gherkin por caso de Documentos, Sistemas, Aplicativos, Tipos de Serviço ou Serviços |
| [Automacao/GCONF/Feature/MonitorDeContratos/](Automacao/GCONF/Feature/MonitorDeContratos) | Casos de Consulta, Licenças e ciclo completo de contrato |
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
| `npm run test:gconf:completa -- --gravar` | Habilita os 58 casos em Chromium headless, incluindo as gravações do ciclo CT19 em homologação |
| `npm run test:gconf:regressao -- --headed` | Mostra o navegador durante a regressão |
| `npm run test:gconf -- --list` | Gera e lista os cenários sem abrir o GCONF |
| `npm run test:gconf:regressao -- --grep "LOGIN-CT01\b"` | Executa apenas o login válido |
| `npm run test:gconf:regressao -- --grep "CADASTRO-CT01\b"` | Executa apenas o cadastro e a exclusão de documentos |
| `npm run test:gconf:regressao -- --grep "CADASTRO-"` | Executa todos os casos de cadastro |
| `npm run test:gconf:regressao -- --grep "@aplicativos"` | Executa apenas os casos de Aplicativos |
| `npm run test:gconf:regressao -- --grep "@tipos-de-servico"` | Executa apenas Tipos de Serviço |
| `npm run test:gconf:regressao -- --grep "@servicos"` | Executa apenas Serviços |
| `npm run test:gconf:regressao -- --grep "@dashboard"` | Executa apenas os casos do Dashboard |
| `npm run test:gconf:regressao -- --grep "@monitor-contratos"` | Seleciona os casos de Consulta, Licenças e ciclo de contrato |
| `npm run test:gconf:regressao -- --grep "@consulta-contratos"` | Executa apenas as consultas do Monitor |
| `npm run test:gconf:regressao -- --grep "@licencas"` | Executa apenas as verificações do formulário de Licenças no Monitor |

Para selecionar um caso, use sua chave completa, como `LOGIN-CT01` ou `CADASTRO-CT01`. Os dois são casos distintos. O padrão `\b` ao fim do filtro delimita o número para selecionar somente o código indicado mesmo quando surgirem números mais longos. A ordem de execução dos casos segue a descoberta dos arquivos e cenários pelo Playwright.

Para rodar as consultas da API, configure `QA_API_URL`, `QA_API_USUARIO` e `QA_API_SENHA` e use `npm run test:api`. O relatório local contém status, tempo e contagem, quando aplicável.

## Conferir os novos fluxos

A suíte tem 58 cenários. Seis verificam a abertura e a estrutura das grades de outros módulos com a tag `@menus`. As últimas ampliações incluem Dashboard, Tipos de Serviço, Serviços, Consulta de Contratos, Licenças e o ciclo completo de contrato.

Use `npm run test:gconf:regressao -- --list` para confirmar que o Playwright encontra os casos. Depois selecione a área pelo filtro da tabela e execute os casos em homologação. Os comandos de listagem verificam a descoberta dos cenários e a ligação com os passos. A confirmação dos resultados de negócio vem da execução na aplicação.

Nos cadastros que gravam dados, a verificação compara o estado anterior com o estado salvo na mesma execução. O cenário localiza o próprio registro, conferindo o que foi criado, alterado ou excluído. Nas consultas, verifique o resultado em relação ao filtro aplicado e à massa prevista para o caso. Consulte o [catálogo](docs/cenarios-gconf.md) para identificar o escopo de cada teste e as condições de execução.

### Dados usados nos cadastros

Os cenários de Serviços dependem do tipo `GIR-INVENTÁRIO ROTATIVO` disponível no ambiente de homologação. Os próprios testes geram os dados sintéticos de cadastro. Os casos de banco e agenda conferem rascunhos sem ativar banco real.

### Massa de teste do Dashboard

O comando `test:gconf:completa` usa a empresa e o cliente de `dados_ciclo_contrato.local.json`. Antes dos testes, o comando seleciona a empresa e o cliente pelo nome e CNPJ, consulta o Monitor e escolhe o maior ID numérico entre as licenças visíveis do tipo configurado com contrato numérico. O Dashboard e o Monitor usam esse par somente para leitura. A opção `--gravar` habilita a criação de outra licença pelo CT19 e as etapas de reajuste, publicação e comissão. Consulte o [guia do ciclo](docs/ciclo-contrato-gconf.md) antes de executar. As variáveis ficam restritas ao processo da regressão.

Para executar `DASHBOARD-CT03` separadamente, configure `GCONF_DASHBOARD_BUSCA_LICENCA` e `GCONF_DASHBOARD_NOME_LICENCA` com o termo de busca e o nome exibido de uma licença sintética. Se o cliente tiver várias licenças, defina também `GCONF_DASHBOARD_ID_LICENCA` para identificar a opção e conferir o ID no painel. Sem termo ou nome, o cenário fica ignorado.

### Massa de teste do Monitor de Contratos

- `GCONF_MONITOR_CONTRATO_TESTE` (Nº Contrato) e `GCONF_MONITOR_LICENCA_TESTE` (ID da licença correspondente) habilitam `MONITOR-CONTRATOS-CT02`. O teste consulta pelo contrato e identifica a licença na grade; se faltar uma variável fica ignorado. O `MONITOR-CONTRATOS-CT18` gera um número sintético de contrato para testar a grade vazia.
- `GCONF_MONITOR_EMPRESA_TESTE` é opcional para as consultas por licença e para os filtros por data. Se usada, informe o nome exibido para uma empresa sintética do ambiente. Para testar a consulta positiva por licença, use uma licença da empresa escolhida.
- Os casos com a tag `@licencas` cobrem preenchimento, pesquisa, campos obrigatórios e descarte do rascunho. O `MONITOR-CONTRATOS-CT19` segue da criação à publicação, reajuste e comissão usando a licença criada no próprio teste. Ele só executa com a massa de homologação e a ativação explícita descritas no [guia do ciclo completo](docs/ciclo-contrato-gconf.md).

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

