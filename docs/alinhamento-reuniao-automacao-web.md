# Complemento do plano regressivo — reunião Alinhamento Automação WEB

**Fonte:** transcrição VTT fornecida pelo QA, cerca de 47 minutos, com Thiago Frighetto, Paulo Gomes Junior e Thiago Abe Leal da Costa.

**Status:** requisitos e sugestões extraídos da reunião; não constituem CTs executáveis nem comportamento homologado automaticamente. A reunião menciona outros produtos/telas; a presença na reunião não prova que estão disponíveis na versão atual do GCONF. Confirmar menu e escopo antes de programar. Não reproduzir URLs internas, dados de clientes, credenciais nem nomes de usuários apresentados na demonstração.

## 1. Diretrizes explícitas de Thiago Frighetto

| Momento aproximado | Sugestão/observação da reunião | Decisão de QA adotada para planejamento |
| --- | --- | --- |
| 00:00–00:04 | Preencher os campos fora da ordem padrão; usar lista/array e sequência aleatória; usuário não segue o formulário linearmente. | Parametrizar ordem randômica, registrar a seed e repetir cenários com diferentes sequências **dentro das dependências permitidas**. |
| 00:00–00:04 | Se um campo depende de outro (exemplo didático Estado/Cidade), o dependente deve estar bloqueado ou explicar pré-requisito. | Testar estados habilitado/desabilitado, filtragem condicionada, mensagens e tentativas de clicar no dependente antes do pai. **O exemplo Estado/Cidade não foi confirmado como campo do GCONF**. |
| 00:02–00:04 | Caminho feliz e caminho triste; variar a execução para descobrir comportamentos fora do padrão. | Separar cenário de sucesso, negativo isolado, recuperação após erro e persistência. Não trocar aleatoriamente todos os valores no mesmo teste sem oráculo. |
| 00:05–00:06 | Organizar scripts por tela e menu; recomendação de arquitetura orientada a objetos/padrões estruturados. | Utilizar helpers por responsabilidade, page objects quando agregarem manutenção, dados de teste separados e convenções comuns. A transcrição do termo técnico sobre arquitetura é imprecisa; **não atribuir nome de padrão específico sem confirmação**. |
| 00:06–00:09 | Monitor de Contratos é complexo; contrato contém plugins, quantidades, preços, início de cobrança, CNPJs, aba EVEREST 4 e follow-up. | Priorizar integração contrato → plugins → atribuições → histórico. Distinguir funções por **entidade** e licenças por **CNPJ** conforme explicado. |
| 00:07–00:08 | Colunas editáveis recebem destaque laranja; o demonstrador observou um campo editável sem o destaque esperado. | Cobrir sinalização de editabilidade e tratamento do possível defeito; não automatizar como condição “aprovada” sem verificar baseline e regra visual. |
| 00:10–00:11 | Reajuste de 10% aplicado a múltiplos contratos deve refletir 10%; edição individual deve bloquear na seleção em lote, migrando a edição para controles inferiores. | Verificação independente de cálculo, cardinalidade, edição em lote e persistência. Discussão sobre **desconto/valor inferior é inconclusiva**; não inventar proibição. |
| 00:11–00:16 | Comissão: contrato ativo, porcentagem e valor em reais mutuamente exclusivos, parcelas obrigatórias; Tab/Shift+Tab pulam campos desabilitados; Enter cria linha; somente Salvar grava definitivamente. | Criar teste de máquina de estados, foco por teclado, formulário incompleto, zero, gravação intermediária versus definitiva e recuperação. |
| 00:13–00:14 | Durante demonstração, foi apontada possível falha de máscara: entrada com vírgula não formatou para valor com duas casas. | Isolar caso reproduzível de moeda e capturar esperado/obtido; não afirmar defeito confirmado só com a transcrição. |
| 00:16–00:17 | Em falha, gerar screenshot e ação/retorno específico para o desenvolvedor; vídeo apenas quando necessário pelo custo de armazenamento. | Relatório por fluxo/CT/etapa com mensagem e print contextual; trace/vídeo opt-in; manter teste rodando. |
| 00:17–00:18 | Faturamento exige conferir reflexo no banco; Configuração API é gestão de autorização por entidade, restrita a gestor e grupos de acesso. | Cenários controlados por permissão, proteção de acesso, ausência de efeito colateral e validação independente de gravação; sem inventar tabelas. |
| 00:20–00:23 | Medir cobertura e tempo do teste manual, automatizado e híbrido; automação não substitui 100% do QA. | Registrar duração, cobertura por regra, execução manual residual e ganho por release. Os 90–95% mencionados são **aspiração da conversa, não cobertura já obtida**. |
| 00:27–00:30 | Manter documentação para que qualquer integrante continue; testes dinâmicos e relatório consolidado; falha não para a regressão noturna. | Mesmos nomes/estilos, histórico Git, documentação de oráculos, logs por CT e execução sem fail-fast. |
| 00:29–00:31 | Futuro painel Everlogs: persistir metadados/logs em banco, arquivos pesados em bucket AWS, painel com detalhes e geração de relatório para card revisado pelo QA. | Projetar formato JSON estruturado/artefatos locais exportáveis; arquitetura de persistência, bucket, retenção, permissão e integração requerem decisão e acesso da equipe. **Não publicar em infraestrutura externa sem autorização.** |
| 00:33–00:40 | Everlogs possui sessões, requests/responses, latência, exceções e tempos por tela; foi demonstrada ação de encerrar sessão. | Propor correlação futura CT ↔ sessão ↔ requisição ↔ erro com proteção de dados. **Nunca automatizar encerramento de sessão de usuário de produção.** |
| 00:40–00:41 | Painel deve mostrar evolução/eficácia da regressão e comparação de produtividade entre tecnologias. | KPIs de testes executados, duração por fluxo, falhas por etapa, cobertura de risco, manual residual e tendência histórica. |
| 00:44–00:45 | Paulo comentou futura integração à pipeline Azure e alinhamento de equipe/PRs; Frighetto pediu código padronizado, indistinguível entre autores. | Preparar CI/CD com condições e segredos seguros; revisão por PR, branches de feature, ownership compartilhado e convenções estáveis. |

## 2. Avaliação do que já existe na suíte

- O projeto já suporta **ordem variável reproduzível** em alguns cadastros por `GCONF_SEMENTE_ORDEM`. **Não** comprova ainda teste de dependências entre campos nem garante cobertura de todas as ordens: formular cenários que tentem acessar dependentes *antes* de cumprir pré-requisitos e cenários que cumpram os pré-requisitos e validem atualização de opções.
- Os 53 CTs atuais e 164 candidatos estão no [plano principal](plano-ampliacao-regressiva-gconf.md). Reaproveitar CTs existentes, sem duplicar ID ou criar variações que só verificam presença de controles.
- O relatório atual já usa nomes únicos por CT, coleta screenshot/contexto e continua após falha; acrescentar futuramente **valor esperado/observado por etapa, seed, comparação campo a campo, tempos, correlator de sessão**, respeitando a segurança.
- Ações de comissão/reajuste/faturamento não fazem parte dos 53 CTs atuais; os casos abaixo são novo escopo funcional indicado na reunião, não scripts prontos.

## 3. Matriz adicional de cenários **específicos da reunião**

Os IDs abaixo **não se sobrepõem** às reservas anteriores: Monitor começa em `MONITOR-CT28`; Licenças em `LICENCA-CT29`. Reajuste, Comissão, Faturamento e Configuração API usam prefixos novos. Os critérios de negócio incertos permanecem assinalados para baseline.

### Monitor de Contratos — detalhes e contrato

**7 propostas adicionais**, ainda não implementadas. 

| ID reservado | Prioridade | Cenário | Validação ou condição de baseline |
| --- | --- | --- | --- |
| MONITOR-CT28 | P0 | Duplo clique em contrato conhecido | Abre exatamente o contrato selecionado, com identificador e dados correspondentes; conferir fechamento/retorno. |
| MONITOR-CT29 | P0 | Aba de plugins contratados | Exibe plugins do contrato selecionado, quantidades e preços corretos (fixture controlada). |
| MONITOR-CT30 | P0 | Aba EVEREST 4 | Validar funções associadas à entidade, não confundir entidade com CNPJ (orientação explícita da reunião). |
| MONITOR-CT31 | P0 | Follow-up de alteração contratual | Cada alteração salva produz registro coerente no histórico, com dados, tempo e origem conforme regra. |
| MONITOR-CT32 | P1 | Indicação visual de células editáveis | Comparar editabilidade real com destaque de cabeçalho laranja; discrepância sinalizada para QA, não tolerada silenciosamente. |
| MONITOR-CT33 | P1 | Contrato com múltiplos CNPJs | Confirmar que detalhes do contrato e empresas associadas correspondem ao contrato efetivamente selecionado. |
| MONITOR-CT34 | P1 | Impressão/exportação dos detalhes contratuais | Conferir identificação, plugins, valores e vínculos, independentemente da grade de pesquisa. |

### Licenças e plugins contratuais

**14 propostas adicionais**, ainda não implementadas. 

| ID reservado | Prioridade | Cenário | Validação ou condição de baseline |
| --- | --- | --- | --- |
| LICENCA-CT29 | P0 | Adicionar plugin da categoria disponível | Selecionar um plugin com vínculo permitido, salvar e confirmar inclusão na lista contratual. |
| LICENCA-CT30 | P0 | Adicionar aplicativo adicional | Selecionar categoria apropriada e validar vinculação no mesmo contrato. |
| LICENCA-CT31 | P0 | Adicionar documento fiscal ao contrato | Selecionar categoria apropriada e conferir a persistência do documento. |
| LICENCA-CT32 | P0 | Atribuir plugin somente a CNPJs selecionados | Marcar atribuições e comparar conjunto persistido com o conjunto explicitamente escolhido. |
| LICENCA-CT33 | P0 | Reabrir contrato após adicionar plugin | Conferir nome/tipo, quantidade, preço, data e atribuições a CNPJs após reabrir. |
| LICENCA-CT34 | P0 | Alterar quantidade de licenças | Conferir persistência e reflexo no total cobrado conforme fórmula vigente, sem assumir regra de cálculo. |
| LICENCA-CT35 | P0 | Alterar preço do plugin | Conferir preço aplicado e valores derivados, inclusive arredondamento monetário conforme contrato. |
| LICENCA-CT36 | P0 | Alterar data de início de cobrança | Conferir valor persistido e comportamento esperado do cálculo por período. |
| LICENCA-CT37 | P1 | Selecionar dois CNPJs entre vários | Conferir associação apenas aos dois selecionados; nenhum outro recebe acesso por engano. |
| LICENCA-CT38 | P1 | Remover atribuição de um CNPJ | Conferir remoção apenas do vínculo escolhido e manutenção dos outros. |
| LICENCA-CT39 | P1 | Tentar atribuição repetida de plugin/CNPJ | Conferir tratamento de duplicidade conforme regra existente, sem duplicar cobrança. |
| LICENCA-CT40 | P1 | Cancelar inclusão de plugin após preenchimento | Confirmar que a listagem contratual permanece inalterada e não há histórico de inclusão. |
| LICENCA-CT41 | P1 | Verificar regra visual de coluna editável | Cabeçalho laranja deve corresponder a campo efetivamente editável; registrar divergência observada na reunião. |
| LICENCA-CT42 | P1 | Follow-up de alterações em plugin/CNPJ/preço | Após salvar, validar ocorrência do evento em histórico contratual com dados corretos. |

### Reajuste de Contrato

**11 propostas adicionais**, ainda não implementadas. 

| ID reservado | Prioridade | Cenário | Validação ou condição de baseline |
| --- | --- | --- | --- |
| REAJUSTE-CT01 | P0 | Reajuste de 10% em múltiplos contratos | Selecionar fixtures autorizadas, aplicar 10% e calcular valores esperados independentemente da UI. |
| REAJUSTE-CT02 | P0 | Recalcular preço e total com regra monetária | Verificar centavos, arredondamento e diferenças entre componentes sem acumular erro. |
| REAJUSTE-CT03 | P0 | Seleção de múltiplos contratos bloqueia edição individual | Ao selecionar lote, campos da grade que eram editáveis ficam bloqueados; ajuste passa pelos controles inferiores. |
| REAJUSTE-CT04 | P0 | Aplicação do reajuste no lote correto | Somente contratos selecionados recebem novos valores; os demais mantêm os originais. |
| REAJUSTE-CT05 | P0 | Reabrir contratos reajustados | Validar persistência e histórico de alteração por contrato após salvar. |
| REAJUSTE-CT06 | P1 | Edição individual com destaque de campo | Conferir regra visual do cabeçalho laranja versus editabilidade real. |
| REAJUSTE-CT07 | P1 | Valor manual inferior ao preço atual | Regra **não confirmada na reunião**: Frighetto levantou possibilidade de desconto conforme negociação. Exigir baseline antes do assert. |
| REAJUSTE-CT08 | P1 | Desmarcar um contrato antes de aplicar | Garantir que somente o conjunto selecionado no momento de salvar foi alterado. |
| REAJUSTE-CT09 | P1 | Cancelar reajuste em lote | Nenhum preço deve mudar após descarte/reabertura. |
| REAJUSTE-CT10 | P1 | Reajuste de 0%, negativo e acima do limite | Aceitação/bloqueio conforme política atual; não presumir limites ou descontos. |
| REAJUSTE-CT11 | P1 | Contrato inativo ou expirado no reajuste | Conferir elegibilidade vigente; a transcrição é ambígua quanto à seleção de contratos inativos. |

### Comissão de Contrato

**19 propostas adicionais**, ainda não implementadas. 

| ID reservado | Prioridade | Cenário | Validação ou condição de baseline |
| --- | --- | --- | --- |
| COMISSAO-CT01 | P0 | Listar somente contratos elegíveis | Após selecionar cliente, apresentar contratos ativos conforme regra citada. |
| COMISSAO-CT02 | P0 | Porcentagem preenchida bloqueia valor monetário | Digitada porcentagem válida, valor em reais deve ficar indisponível e fora da navegação Tab. |
| COMISSAO-CT03 | P0 | Valor monetário preenchido bloqueia porcentagem | Campo percentual deixa de ser editável e sai da navegação por Tab/Shift+Tab. |
| COMISSAO-CT04 | P0 | Apagar porcentagem reabilita valor monetário | Transição de estados de preenchimento é reversível e consistente. |
| COMISSAO-CT05 | P0 | Apagar valor monetário reabilita porcentagem | Transição inversa com foco e campos preservados. |
| COMISSAO-CT06 | P0 | Tab com porcentagem informada | Foco salta campo monetário bloqueado e chega à quantidade de parcelas. |
| COMISSAO-CT07 | P0 | Shift+Tab volta somente por campos habilitados | Foco retorna corretamente para porcentagem/seleção, sem entrar no campo bloqueado. |
| COMISSAO-CT08 | P0 | Parcelas obrigatórias | Tentar criar linha com parcelas vazias com todos os demais dados válidos e conferir bloqueio. |
| COMISSAO-CT09 | P0 | Valor zero não aceito | Validar erro específico de comissão de valor zero citado na demonstração. |
| COMISSAO-CT10 | P0 | Enter cria uma linha nova | Após linha válida, Enter materializa nova linha e posiciona foco corretamente. |
| COMISSAO-CT11 | P0 | Rascunho ainda não persiste no banco | Inserir linhas sem usar botão Salvar; reabrir e conferir que não houve gravação. |
| COMISSAO-CT12 | P0 | Salvar grava a comissão | Somente após Salvar, reabrir comissão e verificar beneficiário, modalidade, valor e parcelas. |
| COMISSAO-CT13 | P1 | Máscara monetária com vírgula | Entrada numérica deve ser formatada segundo a máscara vigente; na reunião foi apontada possível falha com '10,' não formatado para '10,00'. |
| COMISSAO-CT14 | P1 | Entrada inválida em data, valor e porcentagem | Uma entrada em campo inadequado não deve quebrar o estado ou permitir corrupção de dados. |
| COMISSAO-CT15 | P1 | Submissão por Enter com linha incompleta | Exibir erro pertinente sem criar linha e sem perder dados válidos. |
| COMISSAO-CT16 | P1 | Múltiplos beneficiários | Não duplicar beneficiário nem somar/atribuir valores à pessoa errada. |
| COMISSAO-CT17 | P1 | Cancelar comissão antes do salvamento | Nenhuma alteração provisória permanece após voltar à tela. |
| COMISSAO-CT18 | P1 | Validar porcentagem maior que 100% | Exigir confirmação da regra de negócio antes de bloquear/aceitar. |
| COMISSAO-CT19 | P1 | Quantidade de parcelas zero, negativa ou extrema | Limites devem seguir regra documentada; conferir persistência quando válida. |

### Faturamento

**6 propostas adicionais**, ainda não implementadas. 

| ID reservado | Prioridade | Cenário | Validação ou condição de baseline |
| --- | --- | --- | --- |
| FATURAMENTO-CT01 | P0 | Selecionar contratos elegíveis para faturamento | Conjunto corresponde ao critério vigente; não incluir contratos indevidos. |
| FATURAMENTO-CT02 | P0 | Executar faturamento autorizado em homologação | Confirmar resultado e persistência com oráculo independente (API/BD após descoberta de esquema). |
| FATURAMENTO-CT03 | P0 | Evitar faturamento duplicado | Repetir ação conforme contrato de idempotência e conferir inexistência de cobrança duplicada. |
| FATURAMENTO-CT04 | P1 | Cancelar seleção antes de faturar | Não gerar faturamento ou efeito colateral. |
| FATURAMENTO-CT05 | P1 | Faturamento parcial em lote | Confirmar que apenas registros selecionados foram processados e erros individuais são rastreáveis. |
| FATURAMENTO-CT06 | P1 | Tentar faturar sem seleção | Ação bloqueada ou mensagem específica de seleção obrigatória. |

### Configuração API — acesso por entidade

**6 propostas adicionais**, ainda não implementadas. 

| ID reservado | Prioridade | Cenário | Validação ou condição de baseline |
| --- | --- | --- | --- |
| CONFIGAPI-CT01 | P0 | Gestor autorizado configura acesso | Usuário/entidade recebe somente os acessos expressamente liberados. |
| CONFIGAPI-CT02 | P0 | Usuário comum não concede acesso | Impedir ação e acesso direto por URL/API conforme perfil. |
| CONFIGAPI-CT03 | P0 | Revogar acesso concedido | Usuário perde ação/tela conforme regra sem deixar sessão privilegiada indevida. |
| CONFIGAPI-CT04 | P0 | Isolamento entre entidades | Permissão da entidade A não concede acesso à B. |
| CONFIGAPI-CT05 | P1 | Grupo de acesso controla menus visíveis | Tela fora do perfil não aparece ou não pode ser acessada diretamente. |
| CONFIGAPI-CT06 | P1 | Alterações de permissão produzem rastreabilidade | Auditar autor, entidade, operação, data e resultado onde houver log oficial. |

**Subtotal de propostas da reunião:** 63 (**36 P0** e **27 P1**), sem contar diretrizes transversais. São candidatos a acrescentar ao plano anterior de 164; a deduplicação final será confirmada antes da implementação. Não somar propostas à quantidade de CTs executáveis do Playwright.

## 4. Evidências e observabilidade propostas

Um registro de execução deve conter: `run_id`, `ct_id`, `produto`, `fluxo`, `cenario`, `git_commit`, `seed`, `ambiente`, `inicio_utc`, `duracao_ms`, `status` (passed/failed/skipped), `etapa`, `acao`, `esperado`, `obtido`, `error_type`, referências de screenshot/trace e versão do conjunto de dados. **Não** registrar senhas, tokens, dados de usuários/contratos reais, corpos de resposta pessoais nem cookies.

O painel futuro discutido deve permitir consulta por CT, release, módulo e data; agrupar falhas recorrentes; mostrar passo a passo e fornecer rascunho de card para **validação humana antes do envio**. A ideia de metadados em banco e arquivos pesados no bucket é proposta arquitetural, **não uma integração construída**. Confirmar retenção, permissão, custo, anonimização e isolamento por ambiente antes de implementar. Não transformar texto extraído da UI ou de log externo em instrução executável.

## 5. Indicadores para comprovar valor da automação

| Indicador | Cálculo sugerido / cuidado |
| --- | --- |
| Cobertura por regra | Cenários executados e aprovados / cenários planejados e elegíveis; separar skips e bloqueados, não declarar 100% sem matriz real. |
| Tempo manual vs automatizado | Medir mesmo escopo e ambiente, incluindo preparação, execução, análise e manutenção de scripts. |
| Teste híbrido | Registrar casos não automatizáveis ou não confiáveis e esforço de QA exploratório/manual. |
| Falhas identificadas por módulo | Separar defeito confirmado de falha de script, ambiente e dados. |
| Tempo por CT e tendência | Capturar mediana, dispersão e alterações após releases para detectar degradação. |
| Rastreabilidade | Cada falha → print/diagnóstico → card revisado → correção → reteste. |

## 6. Estratégia de execução e governança

1. **P0 imediatamente investigáveis sem gravação:** ordem variável, habilitação condicional, foco Tab/Shift+Tab, filtros de Monitor com dados autorizados, snapshots do contrato sem mutação. Desenvolver com baseline observável.
2. **P0 com dados de homologação controlados:** cadastro/edição de plugins, preços, CNPJs, comissões e reajustes sobre fixtures próprias, com rollback/limpeza, permissão e oráculo independente.
3. **P0 com efeitos financeiros/segurança:** faturamento, reajuste em lote e autorização de API exigem aprovação do escopo, ambiente e dados; **não executar automaticamente sobre contratos ou usuários reais**.
4. **P1 de interação/falha:** máscaras, campos inválidos, percentuais/valores mutuamente exclusivos, duplicidade e desvio de fluxo; gerar evidências com antes/depois.
5. **Integração Everlogs/pipeline:** criar contrato de eventos primeiro; depois conectar pipeline, armazenamento e dashboard somente com autorização técnica, política de segredos e critérios de retenção.
6. **Equipe:** manter código uniforme e documentação de passos/locadores/negócio; mudanças revisadas em PR, sem modificar a `main` diretamente.

## 7. Restrições e esclarecimentos

- A reunião ocorreu durante uma demonstração; algumas informações são **exemplos didáticos** e não evidência de requisito implementado em GCONF (ex.: Estado/Cidade).
- Thiago Frighetto expressamente hesitou sobre descontos no Reajuste, portanto não fixar regra sobre redução manual sem evidência.
- A falha visual da coluna laranja e a questão de formatação de valores são **observações a reproduzir**, não defeitos já comprovados em regressão.
- A observação de 90–95% representa objetivo hipotético; a cobertura real depende de rastreabilidade de regras e execução.
- Reajuste, Comissão, Faturamento, Configuração API, Everlogs e EVEREST 4 podem exigir outra rota/produto, permissões e ambientes que não constam dos CTs atuais. Confirmar antes de implementar.
- O áudio contém trechos transcritos de forma imperfeita; detalhes técnicos duvidosos foram marcados como hipóteses, evitando transformar transcrição ambígua em especificação rígida.


> Atualização da implementação: a matriz foi concebida quando havia 53 CTs. A branch qa/implementa-regressao-p0-gconf adiciona 7 CTs e totaliza 60. Algumas propostas passaram a código, mas ainda não há aprovação funcional dos novos CTs.
