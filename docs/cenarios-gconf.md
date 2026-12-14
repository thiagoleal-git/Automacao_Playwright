# Catálogo de cenários do GCONF

**Versão em desenvolvimento:** 71 CTs GCONF (60 anteriores + 11 cenários prioritários de inventário e preenchimento de Monitor/Licenças). Código criado não significa aprovação no navegador.

O prefixo no título identifica o fluxo e o número do teste. **Login** tem sua própria sequência. **Cadastros** contém Documentos, Sistemas, Aplicativos, Tipos de Serviço e Serviços. **Monitor de Contratos** é um menu principal separado; Nova licença é uma ação dentro da tela Monitor de Contratos, não um módulo independente. Assim, `LOGIN-CT01` e `CADASTRO-CT01` são casos diferentes.

Cada link na coluna **Caso** abre o arquivo Gherkin daquele teste. A coluna **Código anterior** permite localizar o mesmo cenário em evidências, cards e relatórios que usavam apenas `CTnn`.

| Caso | Código anterior | O que verifica |
| --- | --- | --- |
| [LOGIN-CT01](../Automacao/GCONF/Feature/Login/ct01_acessar_gconf_com_credenciais_validas.feature) | CT01 | Com credenciais válidas, o menu Cadastros fica disponível. |
| [LOGIN-CT02](../Automacao/GCONF/Feature/Login/ct02_rejeitar_usuario_invalido.feature) | CT02 | Uma tentativa com usuário inválido mantém a tela de login. |
| [LOGIN-CT03](../Automacao/GCONF/Feature/Login/login_ct03_campos_vazios.feature) | — | Autenticação sem usuário e senha. |
| [LOGIN-CT04](../Automacao/GCONF/Feature/Login/login_ct04_senha_vazia.feature) | — | Usuário aleatório com senha vazia. |
| [LOGIN-CT05](../Automacao/GCONF/Feature/Login/login_ct05_usuario_espacos.feature) | — | Usuário composto somente por espaços. |
| [LOGIN-CT06](../Automacao/GCONF/Feature/Login/login_ct06_usuario_muito_longo.feature) | — | Usuário com comprimento anormal. |
| [LOGIN-CT07](../Automacao/GCONF/Feature/Login/login_ct07_usuario_caracteres_especiais.feature) | — | Usuário com caracteres especiais. |
| [LOGIN-CT08](../Automacao/GCONF/Feature/Login/login_ct08_enter_com_dados_invalidos.feature) | — | Credenciais inválidas enviadas com Enter. |
| [LOGIN-CT09](../Automacao/GCONF/Feature/Login/login_ct09_acessar_por_enter.feature) | — | Autenticar por Enter e conferir menu. |
| [LOGIN-CT11](../Automacao/GCONF/Feature/Login/login_ct11_rota_protegida_sem_sessao.feature) | — | Bloquear rota interna em contexto sem sessão. |
| [LOGIN-CT17](../Automacao/GCONF/Feature/Login/login_ct17_recarregar_sessao.feature) | — | Preservar autenticação ao atualizar. |
| [CADASTRO-CT01](../Automacao/GCONF/Feature/Cadastro/Documentos/ct01_cadastrar_e_excluir_documentos.feature) | CT03 | Cria três documentos, confere seus preços, exclui os dois primeiros da execução e confirma que apenas o terceiro permanece entre os três. |
| [CADASTRO-CT02](../Automacao/GCONF/Feature/Cadastro/Sistemas/ct02_cadastrar_sistema_e_editar_executavel.feature) | CT04 | Cadastra sistema e executável, reabre o executável para conferir o cadastro, edita descrição e opções e reabre para conferir a alteração. |
| [CADASTRO-CT03](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct03_cadastrar_aplicativo_ativo_publico.feature) | CT05 | Persiste dados gerais e preços de um Aplicativo ativo e público no perfil catálogo. |
| [CADASTRO-CT04](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct04_cadastrar_aplicativo_ativo_privado.feature) | CT06 | Persiste dados gerais e preços de um Aplicativo ativo e privado no perfil ADS. |
| [CADASTRO-CT05](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct05_cadastrar_aplicativo_cancelado_publico.feature) | CT07 | Persiste dados gerais e preços de um Aplicativo cancelado e público no perfil Data Center. |
| [CADASTRO-CT06](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct06_cadastrar_aplicativo_adicional_ativo_publico.feature) | CT08 | Persiste dados gerais e preços de um Aplicativo Adicional ativo e público no perfil licença. |
| [CADASTRO-CT07](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct07_cadastrar_relatorio_ativo_publico.feature) | CT09 | Persiste dados gerais e preços de um Relatório ativo e público no perfil listagem. |
| [CADASTRO-CT08](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct08_editar_descricao_e_precos.feature) | CT10 | Edita descrição e valores monetários e confere os valores persistidos. |
| [CADASTRO-CT09](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct09_editar_opcoes_de_catalogo_ads_e_licenca.feature) | CT11 | Edita as opções, mantém apenas Listar marcada e confere o resultado ao reabrir. |
| [CADASTRO-CT10](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct10_editar_apresentacao_everest_store.feature) | CT12 | Edita os textos da EVEREST Store, preserva a data cadastrada e confere os dados ao reabrir. |
| [CADASTRO-CT11](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct11_voltar_da_confirmacao_de_descarte.feature) | CT13 | Volta da confirmação de descarte, salva a edição e confere os dados persistidos. |
| [CADASTRO-CT12](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct12_impedir_cadastro_sem_descricao.feature) | CT14 | Tenta salvar sem descrição e verifica a indicação de campo obrigatório. |
| [CADASTRO-CT13](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct13_impedir_cadastro_sem_sigla.feature) | CT15 | Tenta salvar sem sigla e verifica a indicação de campo obrigatório. |
| [CADASTRO-CT14](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct14_cadastrar_tipo_basico.feature) | — | Cadastro de tipo de serviço e listagem. |
| [CADASTRO-CT15](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct15_persistencia_tipo_servico.feature) | — | Persistência de dados do tipo. |
| [CADASTRO-CT16](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct16_integracao_flags_ativas.feature) | — | Duas flags de integração ativas. |
| [CADASTRO-CT17](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct17_integracao_flags_desativadas.feature) | — | Integrações desativadas. |
| [CADASTRO-CT18](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct18_alterar_integracao.feature) | — | Edição das flags de integração. |
| [CADASTRO-CT19](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct19_agendamento_manual.feature) | — | Agendamento manual. |
| [CADASTRO-CT20](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct20_sem_descricao.feature) | — | Descrição obrigatória. |
| [CADASTRO-CT21](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct21_email_invalido.feature) | — | E-mail inválido. |
| [CADASTRO-CT22](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct22_cadastrar_servico.feature) | — | Cadastro de serviço com log. |
| [CADASTRO-CT23](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct23_persistencia_servico.feature) | — | Persistência dos dados gerais. |
| [CADASTRO-CT24](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct24_editar_ssl.feature) | — | Persistência do SSL após edição. |
| [CADASTRO-CT25](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct25_vincular_banco.feature) | — | Banco vinculado ao serviço. |
| [CADASTRO-CT26](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct26_servico_sem_descricao.feature) | — | Descrição obrigatória. |
| [CADASTRO-CT27](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct27_minutos_negativos.feature) | — | Intervalo de controle negativo. |
| [CADASTRO-CT131](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_ct131_recuperar_descricao_obrigatoria.feature) | — | Corrigir descrição obrigatória e comprovar persistência. |
| [CADASTRO-CT132](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_ct132_recuperar_sigla_obrigatoria.feature) | — | Corrigir sigla obrigatória e comprovar persistência. |
| [CADASTRO-CT133](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_ct133_descartar_edicao.feature) | — | Descartar edição e preservar os dados salvos. |
| [DASHBOARD-CT01](../Automacao/GCONF/Feature/Dashboard/dashboard_ct01_consultar_licenca.feature) | — | Pesquisa e detalhes da licença. |
| [DASHBOARD-CT02](../Automacao/GCONF/Feature/Dashboard/dashboard_ct02_busca_inexistente.feature) | — | Pesquisa de licença inexistente. |
| [DASHBOARD-CT03](../Automacao/GCONF/Feature/Dashboard/dashboard_ct03_limpar_pesquisa.feature) | — | Limpeza de pesquisa. |
| [DASHBOARD-CT04](../Automacao/GCONF/Feature/Dashboard/dashboard_ct04_referencia_exata.feature) | — | Consultar licença de referência inequívoca. |
| [MONITOR-CT01](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct01_consultar_padrao.feature) | — | Consulta com filtros padrão. |
| [MONITOR-CT02](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct02_filtro_ativo.feature) | — | Consulta de contratos ativos. |
| [MONITOR-CT03](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct03_filtro_bloqueado.feature) | — | Consulta de contratos bloqueados. |
| [MONITOR-CT04](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct04_filtro_cancelado.feature) | — | Consulta de contratos cancelados. |
| [MONITOR-CT05](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct05_filtro_pendente.feature) | — | Consulta de contratos pendentes. |
| [MONITOR-CT06](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct06_filtrar_empresa.feature) | — | Consulta por empresa. |
| [MONITOR-CT07](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct07_filtro_numero.feature) | — | Consulta por número de licença. |
| [MONITOR-CT08](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct08_limpar_filtros.feature) | — | Limpeza de filtros avançados. |
| [MONITOR-CT09](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct09_datas_invertidas.feature) | — | Datas invertidas. |
| [MONITOR-CT10](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct10_auditar_preencher_filtros.feature) | — | Inventaria os filtros visíveis do Monitor e aplica uma consulta por situação, sem escrita. |
| [MONITOR-CT11](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct11_preencher_todos_filtros.feature) | — | Preenche entidade, número de licença, intervalo de datas e situação, sem gravar. |
| [MONITOR-CT12](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct12_nova_licenca_empresa_inexistente.feature) | — | Nova licença — Pesquisa de empresa inexistente. |
| [MONITOR-CT13](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct13_nova_licenca_empresa_busca_curta.feature) | — | Nova licença — Pesquisa de empresa com um caractere. |
| [MONITOR-CT14](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct14_nova_licenca_fechar_busca_empresa.feature) | — | Nova licença — Fechar pesquisa sem inclusão. |
| [MONITOR-CT15](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct15_nova_licenca_usuarios_obrigatorio.feature) | — | Nova licença — Usuários obrigatórios. |
| [MONITOR-CT16](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct16_nova_licenca_contrato_obrigatorio.feature) | — | Nova licença — Contrato obrigatório. |
| [MONITOR-CT17](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct17_nova_licenca_usuarios_negativos.feature) | — | Nova licença — Quantidade negativa de usuários. |
| [MONITOR-CT18](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct18_nova_licenca_auditar_campos_licenca.feature) | — | Nova licença — Inventaria campos gerais visíveis do formulário Nova Licença; registra lacunas sem salvar. |
| [MONITOR-CT19](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct19_nova_licenca_preencher_campos_gerais.feature) | — | Nova licença — Preenche oito campos conhecidos com dados variáveis e confere os valores, sem salvar licença. |
| [MONITOR-CT20](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct20_nova_licenca_variar_preenchimento.feature) | — | Nova licença — Varia a ordem e os dados de preenchimento dos campos gerais, sem salvar licença. |
| [MONITOR-CT21](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct21_nova_licenca_datas_e_faturamento.feature) | — | Nova licença — Preenche três calendários, dia de faturamento e Prime sem salvar licença. |
| [MONITOR-CT22](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct22_nova_licenca_campo_monetario.feature) | — | Nova licença — Audita cabeçalho financeiro, edita valor temporário e cancela, sem salvar licença. |
| [MONITOR-CT23](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct23_nova_licenca_preenchimento_geral_datas_valores.feature) | — | Nova licença — Preenchimento integrado de campos mapeados, datas, faturamento e valor, com cancelamento e sem Salvar. |
| [MONITOR-CT24](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct24_nova_licenca_preenchimento_total_a.feature) | — | Nova licença — Preenche e confere todos os 13 campos habilitados identificados no inventário, sem salvar. |
| [MONITOR-CT25](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct25_nova_licenca_preenchimento_total_b_e_datas.feature) | — | Nova licença — Segunda variação dos 13 campos habilitados e verificação dos calendários, sem salvar. |
| [MONITOR-CT26](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct26_nova_licenca_campos_bloqueados.feature) | — | Nova licença — Confere 15 controles desabilitados, inclusive valores informativos e datas bloqueadas. |
| [MONITOR-CT27](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct27_nova_licenca_auditoria_demonstracao.feature) | — | Nova licença — Auditoria de campos condicionais para Demonstração / Data center ACOM, Prime marcado/desmarcado, sem salvar. |
| [MONITOR-CT28](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct28_nova_licenca_auditoria_locacao.feature) | — | Nova licença — Auditoria de campos condicionais para Locação / Data center ACOM, Prime marcado/desmarcado, sem salvar. |
| [MONITOR-CT29](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct29_nova_licenca_auditoria_venda.feature) | — | Nova licença — Auditoria de campos condicionais para Venda / Data center ACOM e próprio, Prime marcado/desmarcado, sem salvar. |
| [MONITOR-CT30](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct30_nova_licenca_auditoria_servicos.feature) | — | Nova licença — Auditoria de campos condicionais para Serviços / Data center ACOM, Prime marcado/desmarcado, sem salvar. |
| [MONITOR-CT31](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct31_nova_licenca_auditar_abas_prime.feature) | — | Nova licença — Inventaria Cadastro, Plugins, Everest 4.0, FollowUp, colunas Regime/% Rateio e Incluir Empresa em Prime N/S, sem salvar. |
| [MONITOR-CT32](../Automacao/GCONF/Feature/MonitorContratos/CicloDeContrato/monitor_ct32_ciclo_completo_positivo.feature) | — | Ciclo positivo integrado — criar, consultar, editar, reajustar, publicar e comissionar a mesma licença; requer dados e autorização de homologação. |

## Categorias de execução

- **Positivos:** 37 CTs `@positivo` — 22 cadastros (`@cadastro-positivo`) e 15 consultas ou navegação (`@consulta-positiva`).
- **Negativos:** 40 CTs `@negativo` — validações inválidas, bloqueios e auditorias exploratórias.
- **Relatórios separados:** `test-results/Positivos/` e `test-results/Negativos/`.
- **Comandos:** `npm run test:gconf:positivos` e `npm run test:gconf:negativos`.

Para critérios de aceite e limites de cobertura, consulte [Categorias GCONF](categorias-positivos-negativos-gconf.md). Classificação não é sinônimo de aprovação funcional.

## Cobertura atual

O catálogo contém **77 cenários GCONF**, sendo 32 do Monitor de Contratos (incluindo Nova licença). Os quinze cenários prioritários cobrem inventário e preenchimento de campos gerais, datas e possíveis valores financeiros sem salvar registros. A gravação comprova interações, mas a semântica de células numéricas e os controles sem identificadores estáveis requerem inspeção no ambiente. Os códigos anteriores permanecem preservados. A listagem Gherkin não comprova sucesso funcional. Consulte a [auditoria de regressão e o protocolo de evidências](auditoria-regressao-gconf-2026-12-12.md) antes de liberar alterações.

## Hierarquia da interface e organização dos testes

O menu principal **Monitor de Contratos** não pertence a **Cadastros**. Os 11 CTs da grade, 20 CTs de Nova licença e o ciclo integrado CT32 estão em `Feature/MonitorContratos/` e subpastas correspondentes. Os passos correspondentes estão em `Steps/MonitorContratos/` e `Steps/MonitorContratos/NovaLicenca/`. O acesso é feito pelo menu principal, sem expandir Cadastros.

## Condições dos testes

- **Documentos.** A verificação de ausência e exclusão usa a grade completa. Rode o caso sem outra execução simultânea do mesmo fluxo. O cenário usa apenas os documentos criados naquela execução nas ações de exclusão.
- **Aplicativos.** Os casos usam o sistema de teste `Everest Test`. Grupo e categoria variam entre as opções habilitadas, quando disponíveis em homologação. Os perfis cobrem flags distintas de catálogo, ADS, Data Center, licença e listagem e usam faixas diferentes de preço e adicional. Cada execução gera um identificador próprio `QA APP` para localizar o registro. Os casos positivos podem manter cadastros no ambiente para conferência posterior.
- **Variabilidade.** A ordem dos campos independentes varia por execução. Use a semente no relatório para repetir a ordem no mesmo caso e grupo de campos. Consulte o [README](../README.md#repetir-a-ordem-de-preenchimento).

## Histórico de homologação

Na rodada anterior à reorganização, as falhas reportadas nos códigos antigos **CT09**, **CT11** e **CT12** correspondem agora a **CADASTRO-CT07**, **CADASTRO-CT09** e **CADASTRO-CT10**. Esse resultado pertence à versão executada naquela rodada. A troca de nomes preserva o significado e as verificações de cada caso. Uma nova execução em homologação é necessária para afirmar o estado da rodada atual.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>

## Identificação das funcionalidades na tela

**Tela do GCONFIG:** Monitor de Contratos. **Ação dentro da tela:** Nova licença. Todos os cenários dessa tela usam o prefixo `MONITOR-CT` para corresponder ao menu real. Os IDs antigos `LICENCA-CT01` até `LICENCA-CT12` foram preservados na [tabela de equivalência](migracao-nomenclatura-monitor-nova-licenca.md) para localizar evidências históricas.
