# Primeiro fluxo do Everloja

As pastas `Feature`, `Steps` e `Recursos` já estão em [Automacao/Everloja](../Automacao/Everloja). A configuração atual da raiz descobre os cenários do GCONF. Ao incluir o primeiro CT do Everloja, configure seu próprio projeto Playwright e comando de execução no mesmo PR.

1. **Escolha um fluxo verificável.** Combine com o time a tela, os dados necessários e o que deve aparecer após a ação. Use homologação para fluxos que gravam dados.
2. **Grave o fluxo.** Na raiz do projeto, execute `npx playwright codegen --target=playwright-test`. Desligue a gravação durante o login. Depois, grave os passos e o resultado esperado. Revise o código copiado para retirar credenciais e dados reais.
3. **Converta a gravação em BDD.** Crie o `.feature` em `Feature/<Módulo>/` e os passos em `Steps/<Módulo>/`. Coloque o login e os localizadores reutilizados em `Recursos/`. Use dados dinâmicos nos campos livres e preserve o identificador na validação.
4. **Configure a execução por produto.** Aponte a configuração BDD para os arquivos do Everloja e use um diretório de geração separado, como `.features-gen/everloja`. Crie um comando `test:everloja` que gere e execute somente essa suíte. Mantenha URL e credenciais separadas das do GCONF.
5. **Valide e documente.** Liste os testes, rode o primeiro CT isoladamente, confirme o resultado em homologação e registre o comando no README. Use os [padrões da automação](padroes-automacao.md) na revisão.

## Exemplo de organização do primeiro CT

```text
Automacao/Everloja/
  Feature/Login/login.feature
  Steps/Login/login.steps.js
  Recursos/login.js
```

Os caminhos acima ilustram um primeiro fluxo de login. Escolha os nomes do módulo e dos arquivos conforme a funcionalidade real. O cenário deve declarar o resultado observável que o time combinar, como a abertura da página inicial. Guarde a sequência de acesso em `Recursos/login.js` quando ela for reutilizada, e faça o passo final verificar um elemento da área autenticada que exista no Everloja.

Combine com o time os nomes das variáveis de ambiente do produto, por exemplo `EVERLOJA_URL`, `EVERLOJA_USUARIO` e `EVERLOJA_SENHA`. Documente essas variáveis junto com o comando da nova suíte. O comando `test:everloja` citado neste guia será implementado junto com o primeiro cenário.

## O que enviar junto com uma gravação

- Nome da tela e sequência de menus.
- Campos que podem variar, formatos aceitos e valores que precisam ser mantidos.
- Resultado esperado após a ação e como conferi-lo ao reabrir ou buscar o registro.
- Um print ou o texto de qualquer confirmação, mensagem de validação ou opção que o gravador identificou apenas pela posição de um botão.
- Se o teste deve manter os registros de homologação ou limpar somente os que ele criou.

## Texto para usar com um assistente de código

> Leia `docs/padroes-automacao.md` e `docs/everloja-primeiro-fluxo.md`. A partir da gravação e do resultado esperado que vou fornecer, implemente um cenário independente em Gherkin e Playwright para o Everloja. Gere dados dinâmicos para os campos livres e valide o registro criado ou editado pelo identificador da execução. Reaproveite a estrutura do projeto, mantenha credenciais fora do código e indique no resultado o que foi verificado localmente e o que depende de homologação.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>
