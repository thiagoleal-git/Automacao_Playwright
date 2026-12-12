# Plano de ampliação regressiva do GCONF — propostas de CT

**Base auditada:** `qa/corrige-hierarquia-menu-gconf` no commit `8c391484`. **Documento de planejamento: nenhum CT novo desta matriz está implementado.** Data de referência: 2026-12-11.

## Fundamentação e limites

A base do projeto possui **53 CTs BDD GCONF** (8 Login, 1 Documentos, 1 Sistemas, 11 Aplicativos, 8 Tipos de Serviço, 6 Serviços, 3 Dashboard, 9 Monitor e 6 Licenças) e 6 GETs de API independentes. A auditoria utilizou os 53 arquivos `.feature`, os 9 arquivos `.steps.js`, configurações, helpers e resultados já fornecidos pelo QA. **Não houve navegação funcional nesta sessão nem confirmação de todas as regras de negócio.** Portanto cada verificação abaixo é uma proposta: quando o comportamento esperado não está comprovado, criar baseline com execução assistida e critérios de aceite antes de usá-la como assert de regressão.

### O que é uma regressão confiável

1. **Oráculo verificável:** um CT deve conferir o conteúdo retornado, o estado persistido e os efeitos no sistema, não apenas a presença de uma grade, um toast ou um botão.
2. **Negativo isolado:** preencher todos os outros campos validamente, alterar somente uma dimensão e confirmar o campo rejeitado **e** a ausência de gravação indevida.
3. **Persistência:** salvar → pesquisar por identificador exato → reabrir → conferir todos os dados importantes; para exclusão, conferir desaparecimento real e idempotência conforme regra.
4. **Dados rastreáveis:** gerar identificadores únicos, anotar o conjunto de dados/seed no relatório e evitar credenciais no output. Gerar casos determinísticos de limites além de valores aleatórios; aleatoriedade irrestrita torna a regressão instável.
5. **Baseline antes da automação:** documentar por campo obrigatoriedade, normalização de espaços, duplicidade, comprimento, máscara, domínio, mínimos/máximos, valores-padrão, transições e efeitos laterais. Não presumir que “zero”, “duplicado” ou caracteres especiais são inválidos sem regra/evidência.
6. **Isolamento e limpeza:** cada CT monta seu próprio estado, edita/exclui apenas seus registros e não depende da ordem dos testes; segregar cenários destrutivos e dados autorizados de homologação.
7. **Cobertura estratégica:** aplicar tabela de decisão e testes pairwise em grupos de flags, separando combinações válidas/inválidas. Evitar 2^N casos indistintos sem risco ou regra.

## Inventário e volume sugerido

| Fluxo | CTs no código | Novos CTs candidatos |
| --- | ---: | ---: |
| Login | 8 | 10 |
| Documentos | 1 | 18 |
| Sistemas e Executáveis | 1 | 18 |
| Aplicativos | 11 | 28 |
| Tipos de Serviço | 8 | 17 |
| Serviços e Bancos | 6 | 22 |
| Dashboard | 3 | 11 |
| Monitor de Contratos | 9 | 18 |
| Licenças | 6 | 22 |
| **Total GCONF** | **53** | **164** |

Prioridades dos candidatos: **P0=43**, **P1=105**, **P2=16**. Os IDs são **reservas de planejamento**, não casos executáveis nem aprovação de comportamento. Se toda a matriz fosse implementada, haveria 217 CTs GCONF, mas o objetivo é proteger risco e negócio, não atingir uma contagem arbitrária.

## Catálogo de propostas por fluxo

### Login

Existentes: **8**. Propostos: **10**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| LOGIN-CT09 | P0 | Login válido pressionando Enter | Sessão autenticada e menu do usuário disponível; sem segunda submissão. |
| LOGIN-CT10 | P0 | Logout após autenticação | Sessão encerrada; página protegida não pode ser acessada sem novo login. |
| LOGIN-CT11 | P0 | Acesso direto à rota protegida sem autenticação | Redirecionamento ou bloqueio efetivo; sem exibir dados protegidos. |
| LOGIN-CT12 | P0 | Login após logout | Nova autenticação válida sem reaproveitar sessão encerrada. |
| LOGIN-CT13 | P1 | Senha formada apenas por espaços | Sem autenticação; validar mensagem ou bloqueio conforme baseline. |
| LOGIN-CT14 | P1 | Usuário correto com senha incorreta | Sem sessão; feedback conforme regra atual, sem divulgar detalhes internos. |
| LOGIN-CT15 | P1 | Usuário com espaços antes/depois | Registrar se o sistema normaliza ou rejeita; comportamento reproduzível. |
| LOGIN-CT16 | P1 | Usuário com diferenças de maiúsculas/minúsculas | Repetir comportamento vigente de normalização ou rejeição. |
| LOGIN-CT17 | P1 | Refresh em área autenticada | Estado de sessão preservado ou redirecionado conforme regra definida. |
| LOGIN-CT18 | P2 | Submissão dupla de login | Não criar requisições ou navegação contraditórias; resultado consistente. |

### Documentos

Existentes: **1**. Propostos: **18**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| CADASTRO-CT28 | P0 | Cadastro isolado com todos os campos válidos | Salvar, pesquisar pelo identificador exato, reabrir e conferir descrição/sigla/preço. |
| CADASTRO-CT29 | P0 | Descrição obrigatória vazia | Preencher restantes validamente; bloquear salvamento e marcar descrição, sem registro novo. |
| CADASTRO-CT30 | P0 | Sigla obrigatória vazia | Isolar ausência da sigla e verificar regra vigente e ausência de gravação indevida. |
| CADASTRO-CT31 | P0 | Preço ausente | Conferir regra de obrigatoriedade/padrão; não interpretar outro campo inválido como erro do preço. |
| CADASTRO-CT32 | P1 | Descrição somente espaços | Verificar normalização/recusa atual; valor não pode se transformar silenciosamente em outro cadastro. |
| CADASTRO-CT33 | P1 | Sigla somente espaços | Isolar comportamento de campo com brancos e conferir estado do registro. |
| CADASTRO-CT34 | P1 | Descrição com espaços laterais | Comparar valor digitado e armazenado; confirmar se há trim e como a busca se comporta. |
| CADASTRO-CT35 | P1 | Descrição duplicada exatamente igual | Executar em dois registros artificiais; validar regra de unicidade vigente e contagem. |
| CADASTRO-CT36 | P1 | Descrição duplicada com diferença de caixa | Comparar duplicidade case-sensitive/insensitive conforme baseline. |
| CADASTRO-CT37 | P1 | Sigla repetida com descrições diferentes | Verificar regra de unicidade da sigla e possível colisão. |
| CADASTRO-CT38 | P1 | Preço zero | Validar aceitação/rejeição conforme faixa permitida; conferir persistência após reabrir. |
| CADASTRO-CT39 | P1 | Preço negativo | Validar bloqueio/mensagem conforme regra atual e ausência de gravação indevida. |
| CADASTRO-CT40 | P1 | Preço com casas decimais excedentes | Verificar máscara, arredondamento/truncamento e valor reaberto. |
| CADASTRO-CT41 | P1 | Preço no limite superior e acima dele | Exercitar limite informado pelo campo/negócio sem assumir valor máximo. |
| CADASTRO-CT42 | P1 | Cancelar inclusão com dados preenchidos | Fechar sem criar; reabrir cadastro novo e verificar que rascunho não foi persistido. |
| CADASTRO-CT43 | P1 | Cancelar confirmação de exclusão | Registro permanece integralmente, inclusive preço. |
| CADASTRO-CT44 | P2 | Editar descrição, sigla e preço de registro criado | Novo valor persistido, antigo ausente e nenhuma duplicação. |
| CADASTRO-CT45 | P2 | Caracteres acentuados, aspas, símbolos e texto longo | Conferir aceitação, escape, limites e exibição sem corromper a grade. |

### Sistemas e Executáveis

Existentes: **1**. Propostos: **18**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| CADASTRO-CT46 | P0 | Nome do sistema ausente | Isolar obrigatório com número e versão válidos; nenhum sistema criado. |
| CADASTRO-CT47 | P0 | Número do sistema ausente | Validar obrigatoriedade/padrão conforme formulário atual. |
| CADASTRO-CT48 | P0 | Versão do sistema ausente | Validar obrigatoriedade/padrão sem atribuir falha a outro campo. |
| CADASTRO-CT49 | P1 | Nome somente com espaços | Validar trim/bloqueio e reabrir caso o cadastro seja aceito. |
| CADASTRO-CT50 | P1 | Número fora da faixa ou com texto | Aplicar valores de borda derivados da máscara/tipo; validar rejeição ou normalização. |
| CADASTRO-CT51 | P1 | Versão em formatos diferentes | Casos válido vigente, formato incompleto e texto; comparar regra atual de versão. |
| CADASTRO-CT52 | P1 | Nome de sistema duplicado | Verificar regra de unicidade e contagem de linhas após salvar. |
| CADASTRO-CT53 | P1 | Número de sistema duplicado | Verificar regra de conflito entre dois sistemas de teste. |
| CADASTRO-CT54 | P1 | Editar número e versão do sistema | Confirmar atualização na listagem e após reabrir; nome e vínculo preservados. |
| CADASTRO-CT55 | P1 | Cancelar edição do sistema | Mudanças não persistem; reabertura apresenta estado anterior. |
| CADASTRO-CT56 | P0 | Executável com sigla vazia | Isolar regra de sigla obrigatória, sem adicionar executável. |
| CADASTRO-CT57 | P0 | Executável com descrição vazia | Isolar regra de descrição obrigatória, sem adicionar executável. |
| CADASTRO-CT58 | P1 | Sigla de executável duplicada no mesmo sistema | Validar unicidade/compartilhamento conforme regra de negócio. |
| CADASTRO-CT59 | P1 | Sigla igual em sistemas diferentes | Validar se o escopo de unicidade é global ou por sistema. |
| CADASTRO-CT60 | P1 | Combinações das flags de executável | Cobrir pares de Validar licença/Data Center/Listar, reabrindo após salvar. |
| CADASTRO-CT61 | P1 | Cancelar inclusão e edição de executável | Nada persistido depois de fechar/descartar; sistema original íntegro. |
| CADASTRO-CT62 | P2 | Remover executável vinculado | Confirmar exclusão e cancelamento em cenários independentes; sem remover sistema. |
| CADASTRO-CT63 | P2 | Excluir sistema com executáveis associados | Conferir regra atual de restrição/efeitos antes de automatizar operação destrutiva. |

### Aplicativos

Existentes: **11**. Propostos: **28**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| CADASTRO-CT64 | P0 | Tipo de aplicativo não selecionado | Demais campos válidos; verificar comportamento de obrigatório/padrão. |
| CADASTRO-CT65 | P0 | Sistema não selecionado | Verificar vínculo obrigatório e ausência de cadastro órfão. |
| CADASTRO-CT66 | P0 | Situação sem seleção | Testar obrigatório/padrão com demais campos corretos. |
| CADASTRO-CT67 | P0 | Publicação sem seleção | Testar obrigatório/padrão mantendo os outros valores válidos. |
| CADASTRO-CT68 | P1 | Descrição somente espaços | Validar normalização ou rejeição sem mascarar outro erro. |
| CADASTRO-CT69 | P1 | Sigla somente espaços | Bloqueio/normalização conforme regra; registro não pode ser criado incorretamente. |
| CADASTRO-CT70 | P1 | Descrição idêntica em duas inclusões | Verificar regra de duplicidade usando identificadores gerados. |
| CADASTRO-CT71 | P1 | Sigla duplicada com descrição distinta | Verificar escopo de unicidade e resultado da segunda tentativa. |
| CADASTRO-CT72 | P1 | Descrição com espaços laterais | Persistir e localizar pelo comportamento vigente (trim ou preservação). |
| CADASTRO-CT73 | P1 | Descrição com acentos, símbolos e aspas | Validar escape, integridade e exibição na grade, sem execução de HTML. |
| CADASTRO-CT74 | P1 | Descrição e sigla no limite de caracteres | Exercitar limite aceito e limite +1; validar mensagens e dados. |
| CADASTRO-CT75 | P0 | Preço zero e adicional zero | Validar regra de valor mínimo e persistência sem transformação silenciosa. |
| CADASTRO-CT76 | P0 | Preço negativo | Bloquear ou normalizar conforme regra estabelecida e verificar ausência de gravação indevida. |
| CADASTRO-CT77 | P1 | Preço acima do limite de campo | Confirmar aceitação, limite e persistência com dados autorizados. |
| CADASTRO-CT78 | P1 | Preço com terceira casa decimal | Verificar arredondamento/truncamento e reabertura do valor monetário. |
| CADASTRO-CT79 | P1 | Preço menor que adicional | Verificar se existe dependência de negócio; não inventar restrição. |
| CADASTRO-CT80 | P1 | Grupo/categoria vazios ou incompatíveis | Verificar se a escolha do tipo condiciona opções e obrigatoriedade. |
| CADASTRO-CT81 | P0 | Alternar todos os cinco checkboxes e reabrir | Persistência de combinação válida, sem marcar/desmarcar outros campos. |
| CADASTRO-CT82 | P1 | Matriz pairwise de flags | Cobrir combinações válidas de catálogo, ADS, Data Center, licença e Listar sem 32 CTs redundantes. |
| CADASTRO-CT83 | P1 | Alternar situação Ativo/Cancelado após cadastro | Persistência da mudança e reflexos esperados na listagem. |
| CADASTRO-CT84 | P1 | Alternar publicação Público/Privado após cadastro | Persistência e visibilidade conforme baseline de perfil e permissão. |
| CADASTRO-CT85 | P0 | Editar apresentação EVEREST Store e salvar | Reabrir título, texto e data; investigar falha registrada no CT10 antes de expandir. |
| CADASTRO-CT86 | P1 | Apresentação vazia e texto no limite | Validar regra de conteúdo e tamanho; sem perder demais campos. |
| CADASTRO-CT87 | P1 | Data de publicação inválida e data-limite | Verificar validação da data segmentada, inclusive virada de mês/ano. |
| CADASTRO-CT88 | P1 | Descartar edição após navegar entre abas | Nenhum campo parcial deve persistir; confirmar mensagem e estado anterior. |
| CADASTRO-CT89 | P2 | Salvar duas vezes rapidamente | Verificar idempotência do botão e ausência de duplicação. |
| CADASTRO-CT90 | P2 | Editar depois de filtrar/paginar | Confirmar que foi modificado somente o registro correto. |
| CADASTRO-CT91 | P2 | Excluir aplicativo de teste (confirmar e cancelar) | Validar exclusão e cancelamento em CTs isolados, respeitando vínculos. |

### Tipos de Serviço

Existentes: **8**. Propostos: **17**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| CADASTRO-CT92 | P0 | Descrição com espaços apenas | Validar trim/obrigatório e ausência de cadastro indevido. |
| CADASTRO-CT93 | P0 | Procedimento vazio | Validar se é obrigatório; manter descrição/e-mail válidos. |
| CADASTRO-CT94 | P1 | E-mail vazio | Conferir se opcional ou obrigatório conforme comportamento atual. |
| CADASTRO-CT95 | P1 | E-mail válido com subendereço e domínio | Aceitação e persistência de formato realista, inclusive + e pontos. |
| CADASTRO-CT96 | P1 | E-mail com espaços e formato inválido | Testar validação sem confundir com descrição/procedimento. |
| CADASTRO-CT97 | P1 | Descrição e procedimento duplicados | Conferir unicidade independente de maiúsculas/minúsculas e trim. |
| CADASTRO-CT98 | P1 | Descrição com símbolos e acentos | Persistência e renderização segura na listagem. |
| CADASTRO-CT99 | P1 | Limite de tamanho dos campos livres | Testar máximo informado e valor imediatamente superior. |
| CADASTRO-CT100 | P1 | Quatro combinações das duas flags de API | Validar combinação 00,01,10,11 com reabertura, se permitidas. |
| CADASTRO-CT101 | P0 | Agendar dias e conferir após reabertura | Validar exatamente dias, horários e intervalo gravados; superar CT19 atual. |
| CADASTRO-CT102 | P1 | Agendamento sem dias selecionados | Conferir regra de aceitação/rejeição ao usar configuração manual. |
| CADASTRO-CT103 | P1 | Agendamento com fim anterior ao início | Conferir rejeição ou suporte a cruzar meia-noite conforme baseline. |
| CADASTRO-CT104 | P1 | Agendamento com horários iguais | Conferir interpretação da duração zero e mensagens. |
| CADASTRO-CT105 | P1 | Intervalo de execução 0, negativo e limite | Validar limites do campo e persistência. |
| CADASTRO-CT106 | P1 | Alternar configuração herdada/manual | Confirmar habilitação de campos e persistência do modo selecionado. |
| CADASTRO-CT107 | P2 | Credenciais de integração ausentes ou endpoint inválido | Testar somente em homologação autorizada e conforme pré-requisitos da integração. |
| CADASTRO-CT108 | P2 | Cancelar alteração de agendamento | Valores anteriores permanecem após reabrir. |

### Serviços e Bancos

Existentes: **6**. Propostos: **22**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| CADASTRO-CT109 | P0 | Tipo de serviço não selecionado | Validar obrigatoriedade ou padrão sem outros erros de formulário. |
| CADASTRO-CT110 | P0 | Descrição somente espaços | Bloqueio/normalização e ausência de gravação incorreta. |
| CADASTRO-CT111 | P1 | Descrição duplicada | Verificar unicidade entre serviços da mesma configuração. |
| CADASTRO-CT112 | P1 | Tipo de serviço alterado após cadastro | Vínculo atualizado sem perder os demais campos e dados de log. |
| CADASTRO-CT113 | P1 | Minutos de controle zero | Validar faixa permitida e efeito no formulário. |
| CADASTRO-CT114 | P1 | Minutos de alerta zero | Validar se valor zero é aceito e respectiva regra. |
| CADASTRO-CT115 | P1 | Intervalos com valores muito altos | Testar faixa e campos numéricos usando limite detectado. |
| CADASTRO-CT116 | P1 | Alerta menor ou igual ao controle | Verificar se há relação obrigatória entre os campos. |
| CADASTRO-CT117 | P1 | Reiniciar marcado/desmarcado | Salvar e reabrir, conferindo a flag em ambos os estados. |
| CADASTRO-CT118 | P1 | SSL marcado/desmarcado | Complementar CT24 com transição de volta e reabertura. |
| CADASTRO-CT119 | P1 | Dados de log obrigatórios ausentes | Isolar servidor, usuário, senha, porta e banco segundo regra de cada campo. |
| CADASTRO-CT120 | P1 | Porta de log não numérica/zero/limites | Verificar faixa e rejeição conforme regra vigente. |
| CADASTRO-CT121 | P1 | Cancelar edição dos dados de log | Conferir que não houve alteração de credenciais/servidor. |
| CADASTRO-CT122 | P0 | Cadastro de banco vinculado e reabertura | Verificar associação ao serviço, servidor, banco, porta, usuário, tabela e status. |
| CADASTRO-CT123 | P1 | Banco sem cliente selecionado | Validação de vínculo obrigatório, se aplicável. |
| CADASTRO-CT124 | P1 | Banco com nome/servidor vazios | Isolar validações e conferir que não surgiu vínculo incorreto. |
| CADASTRO-CT125 | P1 | Banco com porta inválida | Borda 0, negativa, texto e acima de 65535 quando aplicável. |
| CADASTRO-CT126 | P1 | Agendamento de banco com dias e horários | Reabrir dias, início/fim, intervalo e modo de controle. |
| CADASTRO-CT127 | P1 | Agendamento de banco com horários invertidos | Verificar se admite cruzar meia-noite ou rejeita conforme regra. |
| CADASTRO-CT128 | P1 | Desabilitar e reabilitar banco | Persistência do estado e resultado da listagem/configuração. |
| CADASTRO-CT129 | P2 | Cancelar exclusão de banco vinculado | Garantir que não houve remoção nem perda de associação. |
| CADASTRO-CT130 | P2 | Remover banco criado pelo CT | Verificar vínculo removido sem alterar o serviço principal. |

### Dashboard

Existentes: **3**. Propostos: **11**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| DASHBOARD-CT04 | P0 | Buscar por entidade cadastrada exata | Somente opção correta; selecionar e comparar identificação/estado com dado de referência. |
| DASHBOARD-CT05 | P0 | Buscar por CNPJ conhecido com e sem máscara | Resultado consistente conforme normalização atual. |
| DASHBOARD-CT06 | P1 | Buscar por razão social parcial | Opções compatíveis com o termo, sem entidades não relacionadas. |
| DASHBOARD-CT07 | P1 | Busca com acentos e diferença de caixa | Confirmar normalização vigente da pesquisa. |
| DASHBOARD-CT08 | P1 | Busca com espaços antes/depois | Confirmar comportamento de trim em resultados. |
| DASHBOARD-CT09 | P0 | Buscar inexistente e aguardar carregamento | Aguardar resposta/estado vazio definitivo; não aprovar antes de a busca terminar. |
| DASHBOARD-CT10 | P0 | Trocar da licença A para a licença B | Detalhes de B substituem A; não exibir dados obsoletos. |
| DASHBOARD-CT11 | P1 | Limpar pesquisa após selecionar uma licença | Campo e painel retornam ao estado inicial esperado, sem detalhes residuais. |
| DASHBOARD-CT12 | P1 | Pesquisa com caracteres especiais | Sem quebra da interface ou resultado de outra entidade. |
| DASHBOARD-CT13 | P1 | Recarregar painel com licença selecionada | Estado restaurado ou limpo conforme comportamento atual. |
| DASHBOARD-CT14 | P2 | Erro de consulta/tempo excedido simulado | Mensagem e recuperação previsíveis, sem apresentar dados incorretos. |

### Monitor de Contratos

Existentes: **9**. Propostos: **18**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| MONITOR-CT10 | P0 | Filtro Ativo e conferência das linhas | Cada contrato retornado possui situação Ativo; não basta a grade estar visível. |
| MONITOR-CT11 | P0 | Filtro Bloqueado e conferência das linhas | Cada contrato retornado possui situação Bloqueado; tratar vazio se não houver fixture. |
| MONITOR-CT12 | P0 | Filtro Cancelado e conferência das linhas | Cada contrato retornado possui situação Cancelado. |
| MONITOR-CT13 | P0 | Filtro Pendente e conferência das linhas | Cada contrato retornado possui situação Pendente, se estado existir na versão. |
| MONITOR-CT14 | P0 | Filtro por empresa conhecida | Todas as linhas pertencem à empresa; dado de referência obrigatório. |
| MONITOR-CT15 | P0 | Filtro por número de licença existente | Número exato localizado, dados consistentes com detalhe. |
| MONITOR-CT16 | P0 | Filtro por número inexistente | Aguardar conclusão da consulta e validar vazio realmente correspondente ao filtro. |
| MONITOR-CT17 | P0 | Combinar situação, empresa e período | Interseção dos filtros; nenhuma linha viola qualquer condição. |
| MONITOR-CT18 | P1 | Limpar filtros após aplicar múltiplos | Campos retornam ao padrão e nova consulta reflete limpeza. |
| MONITOR-CT19 | P1 | Data inicial maior que final | Validar política de intervalo inválido sem aceitar um vazio genérico como prova. |
| MONITOR-CT20 | P1 | Datas iguais | Conferir inclusão/exclusão do dia conforme regra vigente. |
| MONITOR-CT21 | P1 | Período com limites de mês e ano | Consulta reflete intervalo, inclusive mudanças de mês/ano. |
| MONITOR-CT22 | P1 | Consulta sem registros | Mensagem, contagem e paginação coerentes com o estado vazio. |
| MONITOR-CT23 | P1 | Ordenar coluna ascendente e descendente | Ordenação correta para tipo da coluna, sem perder filtros. |
| MONITOR-CT24 | P1 | Paginar mantendo filtros | Linhas seguintes respeitam filtros e não duplicam registros. |
| MONITOR-CT25 | P1 | Filtro avançado Contém/Igual/Começa/Termina | Verificar operadores disponíveis com dados conhecidos e resultado preciso. |
| MONITOR-CT26 | P1 | Composição E/OU de filtros avançados | Comparar conjuntos retornados para E e OU quando interface suportar. |
| MONITOR-CT27 | P2 | Exportar/imprimir resultado filtrado | Arquivo ou impressão espelha colunas, filtros e registros visíveis. |

### Licenças

Existentes: **6**. Propostos: **22**.

| CT proposto | Prioridade | Cenário | Verificação esperada / comportamento a confirmar |
| --- | --- | --- | --- |
| LICENCA-CT07 | P0 | Cadastro positivo completo autorizado | Vincular cliente/empresa, salvar, reabrir e conferir todos os campos definidos. |
| LICENCA-CT08 | P0 | Número de usuários ausente com resto válido | Isolar obrigatório, mensagem no campo e ausência de registro criado. |
| LICENCA-CT09 | P0 | Contrato ausente com resto válido | Isolar obrigatório, sem bloqueio causado por outro campo. |
| LICENCA-CT10 | P0 | Usuários negativos com resto válido | Validar faixa, mensagem e ausência de licença incorreta. |
| LICENCA-CT11 | P1 | Usuários zero e um | Cobrir bordas próximas do mínimo definido para licença. |
| LICENCA-CT12 | P1 | Usuários no máximo e acima | Obter limite real do formulário; validar máscara e persistência. |
| LICENCA-CT13 | P1 | Número de contrato duplicado | Checar unicidade e série sem gerar contratos reais adicionais. |
| LICENCA-CT14 | P1 | Série ausente e repetida | Verificar regra de série e escopo da combinação contrato/série. |
| LICENCA-CT15 | P1 | Pesquisar empresa por CNPJ com máscara | Identificar empresa inequívoca, usando cadastro autorizado. |
| LICENCA-CT16 | P1 | Pesquisar empresa por razão social parcial | Validar resultado correspondente e seleção consciente. |
| LICENCA-CT17 | P1 | Pesquisar empresa com menos de 3 caracteres | Bloquear filtro ou explicar limite sem incluir empresa automaticamente. |
| LICENCA-CT18 | P1 | Selecionar empresa e cancelar inclusão | Nenhum vínculo indevido, dados de licença permanecem íntegros. |
| LICENCA-CT19 | P1 | Vincular uma empresa autorizada | Confirmação no cadastro e após reabrir licença. |
| LICENCA-CT20 | P1 | Vincular segunda empresa, se permitido | Conferir cardinalidade e ausência de duplicidade. |
| LICENCA-CT21 | P1 | Tentar vincular a mesma empresa duas vezes | Comportamento definido no baseline, sem duas associações acidentais. |
| LICENCA-CT22 | P1 | Alterar situação da licença | Reabrir status e conferir reflexo no Monitor/Dashboard conforme regra. |
| LICENCA-CT23 | P1 | Trocar tipo de licença e hospedagem | Persistência e campos condicionais corretos. |
| LICENCA-CT24 | P1 | Trocar segmento | Persistência e ausência de perda de empresa/vínculo. |
| LICENCA-CT25 | P1 | Cancelar alterações da licença | Reabrir e confirmar estado anterior completo. |
| LICENCA-CT26 | P1 | Salvar licença duas vezes rapidamente | Verificar idempotência e quantidade de contratos gerados. |
| LICENCA-CT27 | P2 | Licença com datas inválidas ou invertidas | Confirmar obrigatoriedade, limites e política de vigência. |
| LICENCA-CT28 | P2 | Permissão de acesso à gestão de licenças | Usuário sem perfil adequado não executa ações não autorizadas. |

## API — cobertura adicional separada do BDD GCONF

Hoje os 6 testes GET validam essencialmente status HTTP 200 e que a resposta contém um objeto. Recomenda-se complementar esse contrato sem misturar a contagem de CTs de UI.

| ID candidato | Prioridade | Cenário | Verificação |
| --- | --- | --- | --- |
| API-ORM-R01 | P0 | Contrato de cada endpoint GET | Validar HTTP, Content-Type, shape, campos obrigatórios e tipos com schema versionado. |
| API-ORM-R02 | P0 | Entidade isolada por request | Garantir que a resposta corresponde à entidade informada e não mistura tenants. |
| API-ORM-R03 | P0 | Dados inexistentes em busca por identificador | Comportamento HTTP e corpo de ausência conforme contrato, sem 500. |
| API-ORM-R04 | P1 | Paginação primeira/última/fora de alcance | Não duplica, omite ou reordena registros incorretamente entre páginas. |
| API-ORM-R05 | P1 | Cabeçalhos de paginação obrigatórios | Validar ausência, vazio e limite de x-Pagina conforme a API. |
| API-ORM-R06 | P1 | Parâmetro de entidade malformado | Validar tratamento de entrada conforme contrato e sem vazamento de exceções. |
| API-ORM-R07 | P1 | Credencial ausente ou inválida | Validar 401/403 ou padrão de autenticação publicado sem expor dados. |
| API-ORM-R08 | P1 | Campos nulos e respostas vazias | Aceitar null somente conforme schema e garantir formato consistente. |
| API-ORM-R09 | P1 | Imagem usuário com retorno binário/nulo | Validar Content-Type e corpo correto, sem assumir JSON para resposta de imagem. |
| API-ORM-R10 | P1 | Tempo de resposta de referência | Registrar série histórica e alertar degradação sem limiar arbitrário. |
| API-ORM-R11 | P2 | Repetição do mesmo GET | Resposta estável para dados imutáveis; não ter efeitos colaterais. |
| API-ORM-R12 | P2 | Paridade entre endpoints listagem/detalhe | Detalhe corresponde ao item listado, usando fixture autorizada. |

## Defeitos de teste a corrigir antes de ampliar volume

| Local atual | Deficiência observável no código | Correção de qualidade |
| --- | --- | --- |
| `DASHBOARD-CT02` | Assert `toHaveCount(0)` pode ser verdadeiro antes de o autocomplete consultar o backend. | Aguardar conclusão da consulta ou estado “sem resultados”; então validar ausência. |
| `MONITOR-CT02` a `MONITOR-CT07` | Apenas verificam que a grade permanece visível. | Comparar linhas reais com situação, empresa ou número usando fixture conhecida. |
| `MONITOR-CT09` | Expressão genérica de texto ou grade vazia pode aceitar resultado incorreto. | Validar erro específico de período ou política de datas documentada. |
| `LICENCA-CT04` a `LICENCA-CT06` | Outros campos ficam incompletos; erro pode ser provocado por outro obrigatório. | Preparar licença completa válida antes de invalidar um campo por vez. |
| `CADASTRO-CT19` | Agendamento salvo termina em visibilidade da linha, sem reabrir e conferir dias/horas. | Conferir agendamento efetivamente persistido. |
| `CADASTRO-CT25` | Confere apenas texto de tabela depois do salvamento do banco. | Reabrir serviço, banco e associação, validando campos e status. |
| `CADASTRO-CT07`, `CT09`, `CT10` | Falhas anteriores de opções Listar e apresentação da Store. | Investigar persistência sem remover assert; manter como regressão bloqueante se regra confirmada. |
| Helpers novos | Uso de `.first()` em controles pouco específicos pode selecionar elemento errado. | Escopo do formulário/modal/grade, cardinalidade exata e falha com contexto. |
| `testes-api/migracao-orm.spec.js` | GETs validam status e `typeof dados === object`, pouco para regressão de schema. | Contracts por endpoint, dados conhecidos, paginação e isolamento. |

## Estratégia de execução

- **Smoke P0:** login, cadastro/edição/persistência por área, consulta com oráculo conhecido e nenhum dado residual; rodar a cada entrega.
- **Regressão P1:** demais cenários de regras, normalização, duplicidade, filtros e combinações pairwise; rodar conforme release e riscos afetados.
- **P2/exploratórios:** limites raros, falhas de integração, concorrência e operações destrutivas; somente em homologação controlada com fixture/limpeza.
- **Gate de promoção:** um novo CT só muda de “proposto” para “executável” depois de regra conhecida, localizador estável, dados válidos, oracle independente, evidência e primeira execução positiva/negativa conforme esperado.
- **Registro mínimo por falha:** produto, fluxo, CT, tentativa, etapa, entrada sem segredos, resultado esperado/observado, print/trace se possível, erro e motivo do skip.

**Não versionar valores reais de credenciais/contratos; não tratar hipóteses como defeitos confirmados.**

## Variações transversais de dados e comportamento

Estas dimensões são **dados de entrada parametrizados** para os CTs priorizados, não necessariamente CTs separados. A combinação deve respeitar o tipo do campo, o baseline e os limites de homologação:

| Dimensão | Exemplos controlados | Oráculo recomendado |
| --- | --- | --- |
| Ausência | Vazio, não selecionado, campo omitido, padrão não modificado | Mensagem específica por campo; nenhuma persistência indevida. |
| Espaços | Só espaços, espaços nas bordas, múltiplos espaços internos e tab quando aplicável | Confirmar trim, preservação ou rejeição do sistema atual. |
| Valores iguais | Descrição e sigla idênticas quando máscara permitir; mesmo valor em campos independentes; dois registros com mesma identificação | Confirmar restrição de duplicidade intra/intercampos; nenhuma colisão inesperada. |
| Caracteres | Acentos, cedilha, apóstrofo, aspas, &, <, >, /, emoji | Renderização segura, sem perda de caracteres ou execução indevida de marcação. |
| Comprimento | 1 caractere, máximo do campo, máximo +1; sequência repetida | Truncamento explícito ou rejeição conforme regra, nunca corrupção silenciosa. |
| Valores monetários | 0,01, zero, negativo, máximo, máximo +1, vírgula, ponto, casas adicionais | Máscara, arredondamento, persistência e total correto conforme baseline. |
| Datas e horas | Hoje, virada de mês/ano, início=fim, inversão, sem dia, meia-noite | Política vigente refletida no formulário e no registro persistido. |
| Ações de usuário | Tab/Enter, clique duplo em Salvar, Cancelar/Voltar, troca rápida de abas | Ausência de gravação duplicada, perda de dados ou estado ambíguo. |
| Combinações | Pairwise de opções independentes, campos dependentes antes/depois, estados ativo/cancelado | Apenas combinações válidas automatizadas; dependências explicitas e conferidas após salvar. |
| Consulta | Texto exato/parcial, caracteres especiais, consulta vazia, vários filtros, dados conhecidos | Verificar conteúdo retornado e conclusão da busca, não somente visibilidade. |

### Fluxos integrados a observar

- **Sistema → Executável → Aplicativo:** criar referências de teste autorizadas, relacioná-las e verificar integridade após edição; não excluir referenciado sem confirmar regra.
- **Tipo de Serviço → Serviço → Banco:** validar opções dependentes e que a edição em um nível não altera vínculos do outro inadvertidamente.
- **Licença → Monitor de Contratos → Dashboard:** mesmo identificador de licença deve produzir informações compatíveis em consulta, grade e painel, respeitando tempos de sincronização.
- **Criação → Edição → Cancelamento → Reabertura:** modelo de estados com asserts antes/depois de cada transição para garantir regressão funcional e não apenas cliques.
- **UI ↔ API/BD:** quando houver contrato de API e dicionário de tabelas confiáveis, usar leitura como oráculo independente. Não inventar tabelas/colunas; executar descoberta antes de propor consultas SQL.

### Evidências de baseline necessárias antes de confirmar os testes

Registrar, por campo e por ação: rótulo, obrigatório/opcional, tipo/máscara, máximo/mínimo, conjunto de valores, pré-requisitos, mensagem de validação, persistência, efeito em outra tela e eventual autorização de teste. O comportamento encontrado hoje precisa de aceite funcional antes de ser fixado como esperado na regressão. Nenhum caso deve ser aprovado somente porque a UI não travou.

## Complemento obrigatório — alinhamento da reunião de Automação WEB

A transcrição da reunião com Thiago Frighetto, Paulo Gomes Junior e Thiago Abe inclui **diretrizes transversais** e **novos fluxos críticos** que passam a orientar o planejamento, sem substituir os 164 candidatos já catalogados.

- **Ordem de preenchimento aleatória com dependências:** não basta embaralhar os campos independentes. Tentar primeiro interagir com campos dependentes ainda bloqueados; depois habilitá-los preenchendo o pré-requisito; conferir filtragem, foco e persistência. Registrar `seed` e resultado esperado por estado.
- **Teclado e máquina de estados:** testar Tab, Shift+Tab, Enter, campos mutuamente exclusivos e máscara de moeda, especialmente no comissionamento.
- **Persistência versus rascunho:** um item ou linha aparecer em tela não significa gravação. Conferir antes de Salvar (nada no banco) e depois de Salvar (dados persistidos), conforme a regra demonstrada.
- **Oráculo financeiro:** para contratos, licenças, reajustes e comissões, calcular valores esperados separadamente do navegador e confrontar com os valores cobrados, sem assumir regra de arredondamento desconhecida.
- **Vínculos e histórico:** validar atribuições de plugin a CNPJs, funções por entidade, follow-up e reflexos entre contrato, Monitor e Dashboard.
- **Evidência por falha, sem interromper:** registrar cada CT, etapa, ação, esperado, obtido, screenshot, duração e referência; futuramente correlacionar com Everlogs/pipeline sem exportar dados sensíveis.
- **Equipe e manutenção:** arquitetura organizada por responsabilidade, código padronizado, documentação e PRs revisáveis. Não inferir o padrão específico mencionado no áudio onde a transcrição ficou imprecisa.

A [matriz específica da reunião](alinhamento-reuniao-automacao-web.md) registra **63 novos candidatos adicionais**, distribuídos entre Monitor detalhado (7), Licenças/plugins (14), Reajuste (11), Comissão (19), Faturamento (6) e Configuração API (6). Assim, o backlog de planejamento passou a **164 + 63 = 227 propostas potenciais**, **além dos 53 CTs executáveis atuais**. O volume não equivale a testes criados ou validados; haverá conferência de sobreposição e regras antes de implementar. O arquivo dedicado contém marcações temporais e ressalvas sobre hipóteses, permissões e ações financeiras.


> Atualização da implementação: a matriz foi concebida quando havia 53 CTs. A branch qa/implementa-regressao-p0-gconf adiciona 7 CTs e totaliza 60. Algumas propostas passaram a código, mas ainda não há aprovação funcional dos novos CTs.
