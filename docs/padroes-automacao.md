# Padrões da automação web

Este guia reúne as convenções do GCONF que o time pode aplicar ao Everloja. Para instalar e executar a suíte atual, consulte o [README](../README.md). Para configurar o primeiro fluxo do novo produto, siga o [guia do Everloja](everloja-primeiro-fluxo.md).

## Onde colocar cada arquivo

| Pasta ou arquivo | Responsabilidade |
| --- | --- |
| `Automacao/<Produto>/Feature/<Módulo>/` | Cenários Gherkin em português, identificados por CT e descritos em termos do comportamento esperado. |
| `Automacao/<Produto>/Steps/<Módulo>/` | Passos JavaScript com Playwright, dados de teste e verificações. |
| `Automacao/<Produto>/Recursos/` | Login, localizadores e ações que mais de um fluxo do mesmo produto reutiliza. |
| `playwright.config.js` e `package.json` | Descoberta de cenários, projetos Playwright e comandos de execução. |
| `.features-gen/` e `test-results/` | Cenários gerados e evidências locais. Gere-os pelo comando da suíte e mantenha-os fora dos commits. |

## Como escrever um cenário

1. Use `Dado` para preparar o estado, `Quando` para a ação testada e `Então` para verificar o resultado. Dê ao CT um título que diga o que ele protege.
2. Isole os dados por cenário. Um teste de edição prepara seu próprio registro ou usa uma referência de homologação combinada com o time. A execução deve funcionar mesmo se outro CT for executado sozinho ou falhar.
3. Gere nomes, descrições, preços e outros campos livres a cada execução. Respeite a máscara e a faixa do campo. Conserve um identificador no nome após editar e use os valores daquela execução na validação.
4. Para tipo, situação, publicação e flags, use combinações explícitas por perfil. Valores exigidos por uma regra de negócio, como o campo obrigatório deixado vazio, devem ser controlados. Use um esquema de cenário com exemplos quando as etapas forem iguais.
5. Após salvar, localize o registro pelo nome ou ID exato e confirme os dados persistidos, de preferência reabrindo o formulário. Se houver exclusão, restrinja-a aos registros criados pela própria execução e valide quais ficaram.
6. Prefira localizadores pelo papel e nome acessível, rótulo ou identificador estável. Use as esperas automáticas e as verificações `expect` do Playwright. Evite posições como `nth(2)`, classes de estilo geradas e pausas fixas. Comente o motivo de uma espera, de uma fórmula ou de um seletor alternativo quando ele não for evidente no código.
7. Use credenciais de homologação pelas variáveis de ambiente ou configuração local ignorada pelo Git. Em logs e anexos, registre apenas os dados de teste necessários para localizar o registro ou entender a falha.

## Como são as rotinas atuais do GCONF

| Rotina | O que faz |
| --- | --- |
| [Login – CT01 e CT02](../Automacao/GCONF/Steps/Login/login.steps.js) | O login válido verifica a presença do menu Cadastros. A tentativa com usuário inválido verifica que a tela de login permanece aberta. O [recurso de login](../Automacao/GCONF/Recursos/login.js) centraliza o acesso e a configuração local. |
| [Documentos – CT03](../Automacao/GCONF/Steps/Cadastro/Documentos/cadastro_documentos.steps.js) | Gera três nomes distintos com sufixos de até seis dígitos e calcula os preços. Confere cada cadastro, valida o nome no diálogo de exclusão e verifica que apenas o terceiro documento da execução permanece. |
| [Sistemas – CT04](../Automacao/GCONF/Steps/Cadastro/Sistemas/cadastro_sistemas.steps.js) | Cadastra um sistema e seu executável com dados dinâmicos, edita a descrição e as opções e reabre o executável para conferir o resultado. |
| [Aplicativos – CT05 a CT09](../Automacao/GCONF/Steps/Cadastro/Aplicativos/cadastro_aplicativos.steps.js) | Exercita cadastros com variações de tipo, situação, publicação, preços e flags. Usa o mesmo identificador do registro na grade e no formulário reaberto. |
| [Aplicativos – CT10 a CT15](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_aplicativos.feature) | Cobre edição de valores e flags, textos da EVEREST Store, retorno do diálogo de descarte e validação dos campos descrição e sigla. |

A grade de Aplicativos renderiza as linhas conforme a rolagem. O helper `buscarAplicativoNaGrade` percorre a área da grade e procura pelo nome exato. O helper `preencherApresentacao` preenche nome, data e texto na aba Store. `registrar` anexa os dados gerados ou conferidos para facilitar o diagnóstico.

## Antes de enviar para revisão

- Liste a suíte com `npm run test:gconf -- --list` ou com o comando equivalente do produto. Essa etapa verifica a descoberta dos cenários e a associação com os passos.
- Execute o CT isolado em homologação. Depois execute o módulo ou a suíte em sequência para detectar interferência entre os testes.
- Anote no PR o comando utilizado, o ambiente, o resultado e as limitações ainda observadas. Se falhar, use o `error-context.md` do Playwright para identificar a etapa antes de repetir um cadastro.
- Abra a mudança em uma branch própria a partir da `main` atualizada. O README deve indicar como executar a suíte quando um produto ou comando novo for incluído.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>
