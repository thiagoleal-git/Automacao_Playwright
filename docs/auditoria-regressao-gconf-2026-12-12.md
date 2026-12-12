# Auditoria QA da regressão GCONF — 12/12/2026

## Fonte da análise e limites

Auditados os arquivos .feature e .steps.js do projeto, recursos compartilhados, reporter e o log da rodada enviada pelo QA. A gravação é uma fonte de interações, não a especificação completa do produto. Não há acesso ao GCONF homologação neste ambiente; execuções funcionais permanecem com o QA.

## Resultado da regressão anterior (47 CTs)

| Resultado | Quantidade |
| --- | ---: |
| Passaram | 17 |
| Falharam | 11 |
| Ignorados por pré-requisitos/autorizações | 19 |
| Total | 47 |

### Diagnóstico das 11 falhas

| CTs | Evidência do log | Tratamento |
| --- | --- | --- |
| MONITOR-CT01, CT07, CT09; LICENCA-CT01, CT02, CT03, CT06 | Não encontrou botão Monitor de Contratos após abrir Cadastros; seis timeouts e um encerramento de página | Navegação central com busca semântica por botão, link, item de menu, tab e texto exato; inspeção de acordeões; falha rápida com botões visíveis. O print posterior da interface confirmou o Monitor de Contratos como menu principal; navegação e pastas foram corrigidas em branch específica. |
| CADASTRO-CT03 | Opção Everest Test não encontrada com nome exatamente igual no combo | Aceita também opção no formato código - Everest Test, mantendo validação de seleção inequívoca. |
| CADASTRO-CT07 e CADASTRO-CT09 | Flag Listar estava desmarcada após salvar e reabrir | Mantida asserção original. Possível defeito, regra de negócio ou salvamento incompleto; não mascarar. |
| CADASTRO-CT10 | Título da apresentação reaberta permaneceu com o valor anterior | Mantida asserção original. Confirmar mecanismo de gravação/commit da aba EVEREST Store. |

Observação: 'Target page, context or browser has been closed' significa que a página não estava mais disponível quando uma ação tentou ocorrer. É compatível com encerramento por timeout; **não prova** que um modal de outro CT tenha permanecido aberto. Cada CT Playwright usa contexto/página isolados por padrão.

## Protocolo de navegação e isolamento

1. Executar login por cenário; não reaproveitar páginas e modais de CTs anteriores.
2. Fechar automaticamente somente diálogos informativos identificados por título e com botão seguro (Fechar, Entendi, OK, Continuar). Não clicar em Salvar, Excluir ou Descartar para desbloquear navegação.
3. Preferir botão/link/menuitem/tab com nome exato. Para menus sem role, usar texto exato único. Explorar apenas acordeões de navegação, sem adivinhar destino.
4. Se não houver destino inequívoco, registrar erro e controles visíveis. Não navegar por coordenadas ou pelo primeiro botão sem rótulo.
5. Para editar, localizar a linha pelo identificador exato, percorrendo grades virtualizadas. Nunca acionar o primeiro ícone de ação sem confirmar que é Editar.
6. Bloquear CTs que dependam de autorização de gravação ANTES de tentar navegar. Skips são exibidos como ignorados, não como aprovados.

## Protocolo de evidências em falha

Em toda falha inesperada de CT, o reporter escreve **um Markdown exclusivo por tentativa**. O nome inclui produto, fluxo, CT, tentativa, timestamp, sufixo aleatório e etapa:

~~~text
GCONF-MonitorContratos-MONITOR-CT09-T01-20261212005220426-a1b2c3-navegar-ate-monitor.md
GCONF-MonitorContratos-MONITOR-CT09-T01-20261212005220426-a1b2c3-navegar-ate-monitor.png
~~~

O Markdown contém fluxo, CT, título, etapa, tentativa, status, duração, data UTC, mensagem e contexto nativo da página quando produzido. O nome tradicional error-context.md deixa de ser o destino final. Se houver screenshot, ele recebe o mesmo nome-base. Se o navegador já tiver fechado e não existir screenshot, o Markdown é produzido mesmo assim e informa que a captura está indisponível. O reporter remove segredos conhecidos em variáveis de ambiente dos textos; revisar os prints antes de compartilhar.

Resultados locais: test-results/resumo-gconf.md, diretórios de cada CT em test-results/ e playwright-report/. O protocolo preserva falhas e não as transforma em skip ou aprovado.

## Matriz de cobertura por fluxo

| Fluxo | Atual | Pontos cobertos | Lacunas prioritárias para novos CTs |
| --- | ---: | --- | --- |
| Login | 8 | Login válido, usuário inválido, campos vazios, espaços, comprimento anormal, caracteres especiais e Enter | Expiração de sessão, logout e múltiplas tentativas conforme regras de autenticação. |
| Documentos | 1 | Cadastro de 3, preço, exclusão de 2, persistência do 3º | Obrigatórios, edição, duplicidade, valores limites e máscaras; confirmar faixas antes de impor rejeições. |
| Sistemas e Executáveis | 1 | Cadastro, reabertura, edição, flags | Duplicidades, campos obrigatórios, cancelamento, limites e exclusão segura. |
| Aplicativos | 11 | Tipos, situações, publicação, perfis, preço, opções, Store, descarte, obrigatórios | Confirmar regras de dependência de flags, arredondamentos e comportamento de Store; corrigir apenas quando houver evidência do funcionamento esperado. |
| Tipos de Serviço | 8 | Criação, edição, flags, agendamento, campos inválidos | Matriz completa de dias/horários, limites, credenciais de integração e persistência do agendamento. |
| Serviços/Bancos | 6 | Criação, edição, SSL, vínculo de banco, intervalos | Faixas numéricas, portas, SSL, credenciais inválidas, dias e horários, remoção do vínculo. |
| Dashboard | 3 | Busca válida, busca sem resultado, limpar busca | Filtros dependentes, carregamento assíncrono, detalhe da licença e persistência das seleções. |
| Monitor de Contratos | 9 | Consulta, estados, empresa, número, filtros, intervalo | Conferir rótulos/estados reais, composição dos filtros, paginação, data inicial/final, exportação/impressão. |
| Licenças | 6 | Consulta de empresas e negativas iniciais | Cadastro positivo completo, vínculo com empresa, datas, alteração de situação, permissões; depender de dados aprovados. |
| **Total GCONF** | **53** | **47 antigos + 6 login negativos** | **Nova rodada necessária para certificar qualquer alteração.** |

## Critérios de expansão

- Casos negativos: todos os campos não testados precisam estar válidos; isolar uma única regra por CT.
- Casos positivos: dados variáveis respeitam tipo, máscara e dependências; após salvar reabrir o registro e conferir o estado.
- Variáveis de ambiente somente para dados autorizados; não versionar segredos.
- Priorização: P0 falhas de navegação e evidência; P1 persistência CT07/09/10 e localizadores; P2 limites, combinações e operações não demonstradas.
- Não aumentar contagem com CTs que só verificam presença de grade sem validar resultado de busca. Uma hipótese ainda não confirmada deve permanecer documentada e identificada como exploratória.

## Qualidade desta entrega

Análise estática do código e simulação do reporter com e sem contexto nativo. Ausente execução funcional no GCONF, portanto nenhum dos novos casos ou reparos foi classificado como aprovado. O comando de regressão permanece: npm run test:gconf:regressao -- --headed.

## Teste unitário do reporter

Executar `npm run test:unit` antes da regressão. Os testes unitários simulam: falha com screenshot e contexto, falha com browser fechado e ausência de diagnóstico em CT ignorado. Eles não verificam a disponibilidade dos menus ou a persistência no GCONF.

## Correção complementar da estrutura (evidência visual)

A captura da lateral do GCONF mostra **Dashboard**, **Cadastros** e **Monitor de Contratos** no mesmo nível principal. O submenu **Cadastros** contém **Aplicações/Documentos**, **Sistemas**, **Aplicativos**, **Tipos de Serviço** e **Serviços**. O acesso ao cadastro de Licenças ocorre pelo fluxo do **Monitor de Contratos**.

Foram movidos 9 arquivos de casos do Monitor para `Feature/MonitorContratos/`, 6 casos de Licenças para `Feature/MonitorContratos/Licencas/` e 2 implementações de passos para `Steps/MonitorContratos/` e `Steps/MonitorContratos/Licencas/`. O helper `entrarNoMenu` foi aplicado aos 15 CTs afetados; `validarNivelMenu` impede a reintrodução do erro de hierarquia. A geração de evidências continua identificando o fluxo Licenças mesmo com a pasta aninhada.

A imagem não comprova se os controles de Monitor e Licenças executam corretamente os filtros; isso exige regressão funcional no navegador. A correção de organização não altera a contagem total de 53 CTs.
