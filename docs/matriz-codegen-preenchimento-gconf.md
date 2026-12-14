# Cobertura de preenchimento GCONF — auditoria da gravação Playwright

**Fonte primária:** gravação original `Texto colado(20261211-210513).txt`, 464 linhas, enviada pelo QA em 11/12/2026.

> Atenção: a gravação original possui campos e valores de login/senha em texto puro e referências empresariais. Não incluir a gravação literal no GitHub, nos prints públicos nem no relatório. A presente matriz não reproduz os segredos.

## [DESCOBERTA] Campos e telas realmente observados

| Tela | Campos/controles observados diretamente | Cobertura na automação |
| --- | --- | --- |
| Dashboard | Pesquisa de licença, seleção de entidade, dados de classificação, situação, data de homologação, plugins e quantidade de usuários | CTs Dashboard existentes; pesquisa positiva requer fixture conhecida |
| Tipos de Serviço | `ds_tipo_servico`, `ds_procedimento`, `email_notificacao`, aba Integração API, endpoint, usuário e senha, aba Agendamento, `qt_minutos`, `hr_inicio_execucao`, `hr_fim_execucao` | CT14–21; alguns exigem autorizações de cadastro e credenciais de homologação |
| Serviços | `ds_servico`, `nr_minutos_execucao_controle`, `nr_minutos_execucao_alerta`, `log_ds_servidor`, `log_nr_porta`, `log_ds_banco_autenticacao`, credenciais, configurações do banco vinculado `ds_servidor`, `ds_banco`, `nr_porta`, `ds_tabela_log`, `nr_minutos_execucao`, `hr_inicio`, `hr_termino` | CT22–27; exige autorização de gravação e dados reais do ambiente |
| Monitor de Contratos | Entidade, campo de número, dois conjuntos Day/Month/Year, tipo da data (opções Liberação, Vencimento e Emissão), situação (Ativo, Bloqueado, Cancelado e Pendente), filtros avançados da grade e pesquisa | CT01–11; CT11 acrescentado para preencher entidade, número, datas e situação no mesmo formulário |
| Nova Licença — dados gerais | `lic_nr_usuarios`, `lic_nr_contrato`, `lic_cd_serie`, `lic_at_tipo_licenca`, `lic_at_tipo_hospedagem`, `lic_cd_cliente`, `lic_at_status_licenca`, `lic_at_segmento` | CT07–09 e CT12 |
| Nova Licença — datas | **Três calendários** por spinbuttons Day/Month/Year; nomes de negócio de cada um não são extraíveis com certeza apenas do codegen | CT10 e CT12, com assert de valores preenchidos. Falha rastreável se número de calendários divergir |
| Nova Licença — faturamento | `lic_dd_faturamento` (opção de dia), opção Prime, seleção do mês de faturamento (exemplo Janeiro) | CT10 e CT12 cobrem dia e Prime. Mês ainda sem localizador semântico inequívoco |
| Nova Licença — grade numérica | Célula formatada `100,00000`, com duplo clique e edição; gravação **não revela claramente** cabeçalho/unidade (pode ser percentual ou valor financeiro) | CT11 e CT12: validação de cabeçalho financeiro antes de qualquer entrada e Escape para cancelar; não transforma ambiguidade em aprovação |
| Nova Licença — empresas e tributação | Pesquisa Incluir Empresa por CNPJ/razão social, células da grade, seleções Lucro Real / Presumido / Simples Nacional | CT01–06 já cobrem partes da pesquisa/validação. Edição tributária e associação positiva ainda precisam de identificação inequívoca do escopo/colunas |
| Nova Licença — outras abas | Cadastro, Plugins e Everest 4 observados no codegen, com operações de edição, descarte e retorno | Inspeção confirmada; cadastros completos de plugins e CNPJs ainda não automatizados com gravação por falta de oráculos e dados autorizados |

## [VALIDAÇÃO] Novos CTs criados nesta branch

- **MONITOR-CT21:** três calendários de Nova Licença, dia de faturamento e checkbox Prime; sem pressionar Salvar.
- **MONITOR-CT22:** procura célula com formato numérico e cabeçalho financeiro dentro da Nova Licença; preenche temporariamente e sai com Escape. Se não houver identificação única, **falha com evidência de descoberta**, sem editar coluna incerta.
- **MONITOR-CT23:** preenchimento integrado dos oito campos gerais mapeados, três calendários, faturamento, Prime e tentativa financeira controlada. Confere os valores, sem salvar a licença.
- **MONITOR-CT11:** preenche entidade disponível, número (usa `GCONF_MONITOR_NUMERO` quando configurado; caso contrário apenas o exemplo `15` da gravação), datas inicial e final e situação no mesmo formulário.

A matriz tem **68 CTs GCONF no total, dos quais 23 Monitor/Licenças**. O executor `test:gconf:monitor:visual` roda primeiro os **8 CTs novos** e depois os 15 anteriores, com navegador visível, worker único e slowMo padrão de 3.000 ms.

## [DESCOBERTA] Lacunas ainda abertas e evidências necessárias

1. **Nome e associação dos 3 campos de data:** conferir legenda/DOM do DatePicker; não chamar nenhum de vencimento, início ou homologação sem verificar a interface.
2. **Mês de faturamento:** a gravação selecionou Janeiro, mas o seletor foi gerado por classes transitórias. Criar localizador por rótulo/ID real durante execução assistida.
3. **Célula `100,00000`:** obter cabeçalho da coluna, máscara e se se trata de preço, percentual ou quantidade. Não pressupor que 5 casas decimais representem moeda.
4. **Regime tributário:** identificar o campo da grade, garantir que o registro pertence ao cadastro temporário e validar a regra de edição antes de gravar.
5. **Empresas vinculadas:** identificar explicitamente CNPJ/razão social de homologação e validar inclusão com confirmação/persistência somente com autorização.
6. **Plugins e Everest 4:** mapear campos, relacionamento contratual e regras de gravar; a gravação de navegação não basta para garantir todas as operações.
7. **Dados financeiros e fiscais sensíveis:** não usar dados reais de contrato, senhas ou cliente que possam ser alterados em produção.

## [EVIDÊNCIAS ESPERADAS] Reteste visual

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright" && git fetch origin && git switch qa/monitor-campos-datas-valores-codegen && git pull --ff-only origin qa/monitor-campos-datas-valores-codegen && set "GCONF_SLOW_MO=3000" && set "GCONF_CAPTURAR_TRACE=SIM" && set "GCONF_GRAVAR_VIDEO=NAO" && npm run test:unit && npm run test:gconf:monitor:visual
```

Os novos CTs ficam na primeira fase e devem gerar inventários e traces em caso de falha. Não interpretar casos ainda sem mapeamento como aprovados; o próximo ciclo deve analisar os artefatos reais do navegador.


### Padronização de nomes do fluxo

Os cenários da ação **Nova licença** da tela **Monitor de Contratos** usam agora IDs `MONITOR-CT12` a `MONITOR-CT23`, na pasta `MonitorContratos/NovaLicenca`. Esta alteração não modifica a validação funcional; veja [mapeamento de IDs antigos](migracao-nomenclatura-monitor-nova-licenca.md).


## [EVIDÊNCIA DE HOMOLOGAÇÃO] Inventário da execução 14/12/2026

O log da fase prioritária registrou **28 controles visíveis** no formulário **Monitor de Contratos → Nova licença**, sendo **8 já mapeados** e **20 IDs adicionais**. Foram aprovados os três primeiros cenários de inventário e preenchimento; o quarto, de filtro do Monitor, falhou no oráculo de grade vazia. Esses resultados pertencem à versão anterior à renomeação; não equivalem à validação da branch atual.

**Controles adicionais comprovados no DOM:** `lic_id_licenca`, `lic_cd_empresa`, `lic_tp_classificacao`, `lic_fl_prime`, `lic_contato_principal`, `lic_telefone`, `lic_email`, `lic_entidade`, `lic_cd_mes_reajuste`, `lic_dd_faturamento`, `lic_vl_everest`, `lic_vl_datacenter`, `lic_vl_adicional`, `lic_vl_desconto`, `lic_vl_acrescimo`, `lic_vl_total`, `lic_chave`, `lic_dh_criacao`, `lic_dh_liberacao`, `lic_at_situacao`.

Os controles de valor `lic_vl_everest`, `lic_vl_datacenter`, `lic_vl_adicional`, `lic_vl_desconto`, `lic_vl_acrescimo` e `lic_vl_total` são **candidatos financeiros pelo nome do ID**, mas seu tipo, máscara e permissão de edição ainda não foram demonstrados pelo log. Os IDs `lic_dh_criacao` e `lic_dh_liberacao` são candidatos de data, sem prova de editabilidade. Os demais podem ser select, check, entrada de texto ou somente leitura; não supor.

A automação agora exporta `test-results/inventario-monitor-nova-licenca.json`, contendo ID, tipo, tag, nome, marcador obrigatório, desabilitado e somente leitura, **sem valores reais de clientes nem credenciais**. Esse arquivo deve ser inspecionado antes de implementar preenchimento automático de todos os 28 controles. **Não preencher ID de licença, chave ou campos calculados por suposição.**

A falha de `MONITOR-CT02` a `CT05` foi consistente no log: após consulta sem linhas visíveis, o oráculo exigiu texto `Nenhuma linha|Nenhum registro` e não o encontrou. Esse log isolado não prova defeito do GCONFIG; são necessárias evidências da grade ou trace para definir o estado vazio correto.


## [VALIDAÇÃO] Ampliação baseada no JSON do MONITOR-CT18

O arquivo `inventario-monitor-nova-licenca.json` confirmou precisamente **28 IDs de controles visíveis**:
- **13 habilitados:** `lic_cd_empresa`, `lic_at_tipo_licenca`, `lic_at_tipo_hospedagem`, `lic_nr_usuarios`, `lic_cd_cliente`, `lic_tp_classificacao`, `lic_fl_prime`, `lic_at_status_licenca`, `lic_at_segmento`, `lic_nr_contrato`, `lic_cd_serie`, `lic_cd_mes_reajuste`, `lic_dd_faturamento`.
- **15 bloqueados:** `lic_id_licenca`, `lic_contato_principal`, `lic_telefone`, `lic_email`, `lic_entidade`, `lic_vl_everest`, `lic_vl_datacenter`, `lic_vl_adicional`, `lic_vl_desconto`, `lic_vl_acrescimo`, `lic_vl_total`, `lic_chave`, `lic_dh_criacao`, `lic_dh_liberacao`, `lic_at_situacao`.

**Não são 28 campos para digitar.** Há 13 campos habilitados e 15 que precisam permanecer desabilitados nesta tela inicial. Os seis `lic_vl_*` são bloqueados; a edição de eventual grade financeira é fluxo separado, que exige coluna e regra confirmadas. Os dois `lic_dh_*` também são bloqueados. Calendários segmentados observados no codegen não aparecem como `id^="lic_"` no inventário, portanto devem ser validados separadamente.

**Novos cenários:** `MONITOR-CT24` (13 habilitados), `MONITOR-CT25` (13 + calendários) e `MONITOR-CT26` (15 bloqueados). As variantes A e B usam números diferentes; opções `A`, `Janeiro`, `7` vieram da gravação original. A empresa pode vir de `GCONF_LICENCA_EMPRESA` ou de uma opção exibida pela interface. Não salvar.

**Resultado aguardado:** ainda não há execução de CT24–CT26 em homologação. Não considerar preenchimento integral da tela aprovado sem o reteste e sem eventuais ajustes de localizadores que a UI real revelar.

## [DESCOBERTA] Banco GCONFWEB e validação de condições (14/12/2026)

O SQL Server contém 157 licenças: Prime=S em 2, ambas com status, classificação e homologação preenchidos; Prime=N em 155, nenhuma com esses três campos preenchidos. A correlação não comprova a lógica de habilitação. Tipos e hospedagens observados: Demonstração/ACOM, Locação/ACOM, Venda/ACOM e próprio, Serviços/ACOM.

## [VALIDAÇÃO] Auditoria de interface sem gravação

Os CTs `MONITOR-CT27` a `MONITOR-CT30` alternam tipo, hospedagem e Prime no formulário Novo e comparam estado de controles e calendários. Não presumem 13 habilitados/15 bloqueados sob todas as condições, não leem valores e não salvam. O inventário MONITOR-CT18 continua sendo apenas a fotografia do estado inicial.

## [EVIDÊNCIAS ESPERADAS]

`test-results/auditoria-condicional-MONITOR-CT27.json` até `CT30.json`, com diffs Prime N/S. A execução em homologação ainda não foi comprovada. Se o estado variar, adaptar CT24-CT26 somente após inspeção do resultado.
