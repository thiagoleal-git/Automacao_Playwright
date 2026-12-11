# Automação de QA

A suíte web usa Playwright, Chromium e Gherkin. O projeto da raiz executa o GCONF. A pasta do Everloja está preparada para receber a primeira suíte.

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `Automacao/GCONF/Feature/` | Cenários em Gherkin, organizados por funcionalidade |
| `Automacao/GCONF/Steps/` | Implementações JavaScript dos passos |
| `Automacao/GCONF/Recursos/` | Rotinas reutilizadas e localizadores do GCONF |
| `Automacao/Everloja/` | Estrutura inicial do produto |
| `Automacao/testes-api/` | Suíte separada de consultas de migração ORM |
| `Automacao/Playwright/playwright-automation/` | Projeto de exemplo independente da suíte do GCONF |
| `.features-gen/` | Arquivos locais gerados pelo playwright-bdd |

## Configurar o GCONF

1. Instale uma versão LTS do Node.js. Na raiz do projeto, rode `npm ci` e `npx playwright install chromium`.
2. Configure `GCONF_URL`, `GCONF_USUARIO` e `GCONF_SENHA` no terminal ou nos segredos do CI. Para execução local, também é possível copiar `Automacao/Config_Geral/Variaveis/dados_acesso.example.json` para `dados_acesso.local.json` na mesma pasta e preenchê-lo com o acesso de homologação. As variáveis de ambiente têm prioridade.
3. Use uma conta de testes e um ambiente autorizado para gravar registros. Mantenha credenciais e dados reais fora dos commits, evidências e gravações compartilhadas.

## Executar

| Comando | Resultado |
| --- | --- |
| `npm run test:gconf` | Gera os cenários BDD e roda a suíte do GCONF no Chromium |
| `npm run test:gconf:regressao` | Executa um CT por vez, sem retentativas e sem interromper a rodada na primeira falha |
| `npm run test:gconf -- --headed` | Abre o navegador para acompanhar a execução |
| `npm run test:gconf -- --list` | Gera e lista os cenários sem abrir o GCONF |
| `npm run test:gconf -- --grep CT03` | Executa somente o cenário de cadastro de documento |

O CT01 verifica o acesso ao menu com credenciais válidas. O CT02 verifica se uma tentativa com usuário inválido mantém a tela de login. O CT03 cadastra três documentos e verifica a descrição e o preço de cada um. Depois exclui os dois primeiros criados pelo cenário e confirma que o terceiro permanece na listagem. O CT04 cadastra um sistema e um executável com dados dinâmicos, edita o executável e reabre o formulário para conferir os valores salvos.

Para rodar as consultas da API, configure `QA_API_URL`, `QA_API_USUARIO` e `QA_API_SENHA` e use `npm run test:api`. O relatório local contém status, tempo e contagem, quando aplicável.

## Executar e revisar uma regressão

Na raiz do projeto, com o acesso de homologação configurado, execute a suíte de referência:

```cmd
npm run test:gconf:regressao
```

Use `npm run test:gconf:regressao -- --headed` para acompanhar com o navegador aberto. Para conferir apenas a descoberta dos casos, use `npm run test:gconf:regressao -- --list`. O Playwright executa a suíte na ordem de descoberta dos arquivos e cenários.

Após a execução, abra o relatório HTML:

```cmd
npx playwright show-report
```

O terminal mostra o resultado de cada CT. Em `playwright-report/`, abra o cenário que falhou para ver a duração, a etapa, a mensagem com o resultado esperado e o observado quando houver uma asserção, e o print automático da falha. Os aplicativos também registram os dados de teste gerados, como o nome do cadastro. Se o teste falhou depois de **Salvar**, use esse nome para conferir se o registro já existe antes de repetir o teste.

Os arquivos em `test-results/` incluem o CT e a etapa da falha no nome, como `err-CT05-reabrir-o-formulario-de.png` para o print e `err-CT05-reabrir-o-formulario-de.md` para o contexto. O terminal aponta os caminhos. Quando o teste falha fora de uma etapa identificável, o nome usa `execucao`.

O relatório e as evidências ficam locais. Antes de compartilhar um print ou log, confira se ele contém apenas informações que podem ir para o card. Use homologação para rodar os cenários de cadastro, edição e exclusão.

## Regressão de aplicativos

Execute somente esse módulo com `npm run test:gconf -- --grep @aplicativos --workers=1 --headed`.

| Cenários | Cobertura |
| --- | --- |
| CT05 a CT09 | Cadastros com variações de tipo, situação e publicação |
| CT10 | Edição da descrição e dos dois valores monetários |
| CT11 | Alteração das opções de catálogo, ADS, Data Center, licença e listagem |
| CT12 | Persistência dos textos da EVEREST Store |
| CT13 | Retorno da confirmação de descarte com preservação da edição |
| CT14 e CT15 | Validação de descrição e sigla obrigatórias |

Cada caso prepara seus próprios dados. Os perfis CT05 a CT09 ativam individualmente catálogo, ADS, Data Center, licença e listagem. Os demais usam combinações adequadas ao fluxo, e cada perfil usa faixas de preço e adicional diferentes. O teste varia grupo e categoria entre as opções habilitadas quando o ambiente disponibiliza esses catálogos. Os registros de teste usam um identificador `QA APP` com sufixo aleatório, preservado ao editar a descrição. O terminal imprime as descrições, siglas e preços, e os anexos do Playwright registram os dados gerados e verificados. Os cenários positivos mantêm os cadastros em homologação para conferência posterior. A suíte usa o sistema de teste `Everest Test`, que deve estar disponível nesse ambiente.

## Adicionar cenários

- Escreva o comportamento esperado em Gherkin. Mantenha os detalhes de navegação e seletores em `Steps` e `Recursos`.
- Gere dados dinâmicos para campos de preenchimento livre, respeitando tamanho, máscara e faixa permitidos. Use valores fixos quando forem parte da regra que o cenário quer testar.
- Valide o resultado usando os próprios dados gerados naquela execução. No CT03, a descrição usa um número aleatório de 1 a 999999 que ainda não aparece na lista. O preço é calculado em centavos a partir desse número.
- Execute o cadastro em um ambiente de testes sem outra execução simultânea do CT03. O cenário exige a grade completa para conferir se o nome sorteado está disponível. Se a grade passar a paginar ou virtualizar os registros, adapte a coleta antes de remover essa proteção.
- Prefira localizadores por papel e nome acessível quando estiverem disponíveis. Use comentários curtos para registrar regras, decisões e dependências da interface que o código sozinho não explica.
- Para registrar um fluxo existente, rode `npx playwright codegen --target=playwright-test`. Desligue a gravação antes do login, ligue depois e registre um fluxo por vez. Anote o resultado esperado e revise o código exportado em busca de dados sensíveis.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>
