# Correção da regressão GCONF — gravação assíncrona e grade de Documentos

## [DESCOBERTA] Evidência da execução

Base: log CMD `Texto colado(20261212-014753).txt`, após a branch anterior `qa/corrige-grade-paginada-e-isola-persistencia`.

| CT | Observado no log | Diagnóstico técnico sustentado |
| --- | --- | --- |
| CADASTRO-CT01 | Cadastro de 3 documentos concluído; durante exclusão, a grade informou 29 registros, mas apresentou **0 linhas renderizadas**. | Necessidade de aguardar re-renderização após excluir e distinguir uma grade temporariamente vazia da ausência real. A paginação pode estar fora de `[role=grid]`. |
| CADASTRO-CT07 | Antes de salvar `Listar=true`; após reabrir `Listar=false`. | Existe divergência após salvamento; instrumentação anterior capturou 1 POST 200 e outro POST ainda sem resposta. |
| CADASTRO-CT09 | Mesma diferença específica no checkbox `Listar`, após cadastro inicial. | Repetição da divergência; possível atraso de gravação/carga ou regra do GCONF, **não** comprovada como defeito de backend. |
| CADASTRO-CT10 | Título e texto editados presentes antes de Salvar, mas valores antigos ao reabrir. | A instrumentação anterior também encerrou com segundo POST ainda pendente. |

## [VALIDAÇÃO] Alterações implementadas

### Salvamento de Aplicativos — CT07, CT09 e CT10

1. Observar operações HTTP de escrita iniciadas durante a ação Salvar.
2. Registrar **status e conclusão da requisição** usando `requestfinished` ou `requestfailed`; não encerrar a observação apenas quando a janela/modal desaparecer.
3. Esperar a finalização das escritas e 700 ms de estabilidade, limitado a 20 s. Caso a escrita permaneça pendente, falhar com diagnóstico específico, **sem aprovar dados incompletos**.
4. Após Salvar, ao reabrir o aplicativo, recarregar a página e recuperar a navegação de Cadastros → Aplicativos, caso a SPA volte à tela inicial. Essa reabertura força leitura nova da listagem antes de conferir os dados.
5. Preservar as asserções dos cinco checkboxes e dos textos EVEREST Store. A ocorrência de HTTP 200 não substitui conferência de dados após reabrir.
6. O anexo `http-salvar-aplicativo` contém apenas método, tipo e status HTTP; nunca URLs, payloads ou segredos.

### Grade de Documentos — CT01

1. Encontrar os controles de paginação no documento inteiro: no MUI, o rodapé de paginação pode ficar fora do elemento `[role=grid]`.
2. Após o diálogo de exclusão fechar, esperar que o **contador de registros diminua exatamente uma unidade**.
3. Se ainda existirem documentos, aguardar até 12 s por linhas reais renderizadas; não classificar grade temporariamente vazia como ausência do documento.
4. Preservar a varredura por páginas e linhas virtualizadas, a localização exata por descrição, a verificação do preço e o teste de exclusão.
5. Se a grade continuar anunciando registros, mas apresentar zero linhas após o prazo, falhar explicitamente como **inconsistência de carregamento/grade**.

## [EVIDÊNCIAS ESPERADAS] Protocolo de reteste

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
git fetch origin
git switch qa/estabiliza-salvamento-grade-gconf
git pull --ff-only origin qa/estabiliza-salvamento-grade-gconf
npm run test:unit
npm run test:gconf -- --list
set "GCONF_SLOW_MO=800"
set "GCONF_CAPTURAR_TRACE=SIM"
npm run test:gconf:regressao -- --grep "CADASTRO-CT01|CADASTRO-CT07|CADASTRO-CT09|CADASTRO-CT10" --headed
```

Critérios: 60 CTs listados, testes unitários sem falhas, quatro CTs efetivamente executados sem interromper a rodada após a primeira falha, logs e evidências por CT. Se persistirem as diferenças de Listar/Store **após requestfinished e recarga**, investigar o comportamento funcional do GCONF com o trace e dados de homologação.

## Limites e segurança

- Este repositório contém a automação, não o código do backend GCONF; não é possível garantir correção de persistência no produto a partir do log CMD isolado.
- Não há trace.zip nem captura de payload/response anexados à conversa atual; os logs provam apenas os estados que foram reportados.
- Não adivinhar rotas de API, parâmetros, tabelas ou regras de aceitação para forçar CTs a passar.
- Os testes automatizados podem criar registros de homologação; executar somente em ambiente autorizado.
- Nada foi aplicado à `main`, a uma base de dados ou ao ambiente de produção.
