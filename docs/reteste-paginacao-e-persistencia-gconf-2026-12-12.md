# Reteste de persistência GCONF — 12/12/2026

## Escopo e evidência

Base: saída CMD fornecida pelo QA em `Texto colado(20261212-013940).txt`, branch `qa/diagnostica-persistencia-regressao-gconf`.
Resultado comprovado: 13 testes unitários aprovados; 60 CTs BDD reconhecidos; 4 CTs selecionados e 4 falhas funcionais.

| CT | Evidência direta do CMD | Natureza da falha |
| --- | --- | --- |
| CADASTRO-CT01 | A listagem informou 26 registros antes do teste, mas só 25 linhas renderizadas. Depois de salvar o primeiro documento, o total passou a 27, ainda com 25 renderizados. Após reload, desapareceu `bt_novo`. | Busca não considerava paginação/virtualização; recarga não reconstruía o menu da SPA. Não é prova de falha de gravação. |
| CADASTRO-CT07 | Antes de salvar, `Listar=true`; depois de reabrir, `Listar=false`. | Divergência observada de estado persistido ou de montagem dos dados. Não remover a asserção. |
| CADASTRO-CT09 | Cinco flags estavam marcadas antes de salvar; ao reabrir, somente `Listar=false`. | Evidência repetida e isolada da mudança de `Listar`, antes da edição. |
| CADASTRO-CT10 | Antes de salvar, título e texto já estavam editados; ao reabrir, os dois voltaram aos valores anteriores. | Divergência após a operação de Salvar; investigar se houve requisição mutável e atualização efetiva. |

## Correções desta branch

### [DESCoberta] CADASTRO-CT01

- A busca varre **linhas virtualizadas e páginas da grade**, usando o identificador exato do documento criado.
- O número total informado por `NN Registros` é usado para verificar a **completude da varredura** antes de afirmar ausência; se a grade cobrir apenas parte dos registros, o CT falha como **inconclusivo**, não como documento ausente.
- Caso a busca integral não encontre o documento, a página é atualizada somente uma vez e o código **reabre Aplicações/Documentos pelo menu Cadastros** antes da segunda verificação.
- As exclusões também são verificadas no conjunto completo de páginas; a terceira inclusão deve continuar presente com o preço correto.
- Uma resposta positiva da UI não equivale automaticamente à comprovação de persistência.

### [VALIDAÇÃO] CADASTRO-CT07, CT09 e CT10

- Mantidas intactas as asserções que detectaram mudanças das flags e perda da apresentação da EVEREST Store.
- O helper de Salvar captura, **somente durante o clique**, requisições HTTP de escrita (`POST`, `PUT`, `PATCH`, `DELETE`) com método, tipo de recurso e status HTTP, em anexo JSON `http-salvar-aplicativo`.
- Não são coletados URL, query string, cabeçalho, cookie, corpo da requisição, senha ou dados de clientes. Resposta 2xx **não comprova gravação**.
- Essas evidências complementam as comparações de flags e apresentação antes/depois já implementadas.

## [EVIDÊNCIAS ESPERADAS] Nova rodada

Executar no CMD Windows, na raiz do projeto:

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
git fetch origin
git switch qa/corrige-grade-paginada-e-isola-persistencia
git pull --ff-only origin qa/corrige-grade-paginada-e-isola-persistencia
npm run test:unit
npm run test:gconf -- --list
set "GCONF_SLOW_MO=800"
set "GCONF_CAPTURAR_TRACE=SIM"
npm run test:gconf:regressao -- --grep "CADASTRO-CT01|CADASTRO-CT07|CADASTRO-CT09|CADASTRO-CT10" --headed
```

Esperado: 60 CTs reconhecidos; unitários sem falha; os quatro CTs seguem sem `max-failures`; para os que falharem, registrar arquivo de erro e print com nome do CT e `trace.zip` quando produzido.

### Diferenciar defeito de produto de falha de automação

- **Documentos:** se a busca paginada encontrar o documento e seu preço, a falha anterior era de visibilidade/paginação. Se não encontrar com cobertura completa, avaliar inserção no banco/API de homologação com fonte confiável antes de concluir defeito.
- **Aplicativos:** se os dados antes de salvar são corretos, se há requisição mutável com resposta 2xx e se o estado ainda reabre diferente, há forte indício de problema de persistência ou regra de normalização. A confirmação de defeito requer comparar payload, resposta, esquema e regra do ERP (sem expor segredos).
- **Caso não haja requisições mutáveis no período observado:** isso não é prova de ausência de gravação; o produto pode executar outra comunicação ou evento. Confrontar o trace do navegador com o comportamento esperado.

## Limitações

A correção foi inspecionada estaticamente, mas **não foi executada no navegador de homologação** nesta sessão. A arquitetura MUI e os rótulos dos botões de paginação precisam ser confirmados no novo trace do CT01. Não considerar CT07/09/10 aprovados por responderem HTTP 2xx. A `main` do time não foi modificada.
