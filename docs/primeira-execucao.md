# Primeira execução no Windows

Este guia assume que você vai executar os testes do GCONF no ambiente de homologação. Os comandos são para o **Prompt de Comando (CMD)** e devem ser executados na ordem apresentada.

## 1. Instale as ferramentas

Instale Git e Node.js LTS. Abra um novo CMD e confira se as ferramentas estão disponíveis:

```cmd
git --version
node --version
npm --version
```

Se o CMD disser que um comando não é reconhecido, confirme a instalação e reabra o terminal antes de continuar.

## 2. Baixe o projeto e prepare o navegador

```cmd
cd /d "%USERPROFILE%"
git clone https://github.com/PauloAcom/Automacao_Playwright.git
cd Automacao_Playwright
npm ci
npx playwright install chromium
```

Se você já clonou o projeto, entre na pasta existente. `npm ci` restaura as versões registradas no `package-lock.json`. O segundo comando instala o Chromium usado pela configuração do GCONF.

## 3. Configure o acesso de homologação

Solicite ao time a URL e uma conta de testes. Na raiz do projeto, copie o modelo para um arquivo local:

```cmd
copy /-Y "Automacao\Config_Geral\Variaveis\dados_acesso.example.json" "Automacao\Config_Geral\Variaveis\dados_acesso.local.json"
notepad "Automacao\Config_Geral\Variaveis\dados_acesso.local.json"
```

Preencha `url`, `usuario` e `senha` dentro da chave `GCONF`. Mantenha o formato JSON do modelo, com aspas duplas. Se o arquivo local já existir, preserve-o e edite apenas o que precisar. O Git ignora esse arquivo. As variáveis `GCONF_URL`, `GCONF_USUARIO` e `GCONF_SENHA` têm prioridade sobre o arquivo e são a opção indicada para uso com segredos do CI.

## 4. Liste e execute

Comece pela listagem. Ela gera os testes BDD e confirma que os passos foram encontrados, sem abrir o GCONF.

```cmd
npm run test:gconf -- --list
```

Depois, rode o login válido para validar o acesso. O navegador abre com `--headed`.

```cmd
npm run test:gconf -- --grep CT01 --headed
```

Escolha o comando conforme a tarefa:

| Comando | Quando usar |
| --- | --- |
| `npm run test:gconf` | Rodar a suíte completa sem mostrar o navegador. |
| `npm run test:gconf -- --workers=1 --headed` | Demonstrar a suíte completa, um cenário por vez na ordem descoberta pelo Playwright. |
| `npm run test:gconf -- --grep CT03 --headed` | Acompanhar somente o cadastro e a exclusão de documentos. |
| `npm run test:gconf -- --grep @aplicativos --workers=1 --headed` | Rodar somente os casos do módulo Aplicativos, um por vez. |
| `npm run test:gconf -- --grep CT05 --debug` | Abrir o Inspector e acompanhar um caso passo a passo. |
| `npm run test:api -- --list` | Listar a suíte separada de consultas de API. Consulte o README para configurar o acesso. |

O argumento `--` repassa as opções seguintes ao Playwright. `--workers=1` evita execução paralela, mas a ordem segue a descoberta dos testes. Em homologação, alguns fluxos salvam registros, e o CT03 exclui dois dos documentos criados por ele.

## 5. Leia o resultado

| Resultado ou erro | O que conferir |
| --- | --- |
| `passed` | O teste passou pelas ações e pelas verificações que o cenário declara. |
| `ENOENT` com `package.json` | Execute `cd` para conferir se o CMD está na pasta do projeto. |
| Chromium ausente | Rode `npx playwright install chromium`. |
| Passo BDD ausente | Confira se o texto no `.feature` corresponde ao passo em `.steps.js` e se o arquivo está dentro do caminho configurado. |
| `strict mode violation` | O seletor encontrou mais de um elemento. Restrinja-o ao modal, à grade ou à linha que o teste usa. |
| `timeout` | Leia o trecho `Call log` e a primeira linha do arquivo do projeto apontada no erro. Em `test-results`, o `error-context.md` pode mostrar o estado da página na hora da falha. |
| Falha depois de **Salvar** | Busque primeiro o identificador gerado no terminal. O registro pode ter sido gravado antes de falhar a validação. |

Para compartilhar uma falha, envie o código do CT, o comando, o trecho do erro e o estado da tela ou o identificador de teste. Oculte credenciais e dados reais. Quando atualizar a cópia local, use `git pull --ff-only` na branch que deseja atualizar e rode `npm ci` se as dependências tiverem mudado.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>
