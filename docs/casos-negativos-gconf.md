# Casos Negativos — GCONF

Cenários inválidos, rejeições, bloqueios e exploração diagnóstica. Um negativo passa quando o comportamento esperado é comprovado.

**Total: 40 cenários.** Execute `npm run test:gconf:negativos`.

| Funcionalidade | CT | Arquivo Gherkin |
|---|---|---|
| Cadastro / Aplicativos | CADASTRO-CT12 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct12_impedir_cadastro_sem_descricao.feature) |
| Cadastro / Aplicativos | CADASTRO-CT13 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Aplicativos/ct13_impedir_cadastro_sem_sigla.feature) |
| Cadastro / Aplicativos | CADASTRO-CT131 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_ct131_recuperar_descricao_obrigatoria.feature) |
| Cadastro / Aplicativos | CADASTRO-CT132 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_ct132_recuperar_sigla_obrigatoria.feature) |
| Cadastro / Aplicativos | CADASTRO-CT133 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Aplicativos/cadastro_ct133_descartar_edicao.feature) |
| Cadastro / Serviços | CADASTRO-CT26 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct26_servico_sem_descricao.feature) |
| Cadastro / Serviços | CADASTRO-CT27 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/Servicos/cadastro_ct27_minutos_negativos.feature) |
| Cadastro / Tipos de Serviço | CADASTRO-CT20 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct20_sem_descricao.feature) |
| Cadastro / Tipos de Serviço | CADASTRO-CT21 | [Abrir caso](../Automacao/GCONF/Feature/Cadastro/TiposServico/cadastro_ct21_email_invalido.feature) |
| Dashboard | DASHBOARD-CT02 | [Abrir caso](../Automacao/GCONF/Feature/Dashboard/dashboard_ct02_busca_inexistente.feature) |
| Login | LOGIN-CT02 | [Abrir caso](../Automacao/GCONF/Feature/Login/ct02_rejeitar_usuario_invalido.feature) |
| Login | LOGIN-CT03 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct03_campos_vazios.feature) |
| Login | LOGIN-CT04 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct04_senha_vazia.feature) |
| Login | LOGIN-CT05 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct05_usuario_espacos.feature) |
| Login | LOGIN-CT06 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct06_usuario_muito_longo.feature) |
| Login | LOGIN-CT07 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct07_usuario_caracteres_especiais.feature) |
| Login | LOGIN-CT08 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct08_enter_com_dados_invalidos.feature) |
| Login | LOGIN-CT11 | [Abrir caso](../Automacao/GCONF/Feature/Login/login_ct11_rota_protegida_sem_sessao.feature) |
| Monitor / Consultas | MONITOR-CT09 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct09_datas_invertidas.feature) |
| Monitor / Consultas | MONITOR-CT10 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct10_auditar_preencher_filtros.feature) |
| Monitor / Consultas | MONITOR-CT11 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/monitor_ct11_preencher_todos_filtros.feature) |
| Monitor / Nova licença | MONITOR-CT12 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct12_nova_licenca_empresa_inexistente.feature) |
| Monitor / Nova licença | MONITOR-CT13 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct13_nova_licenca_empresa_busca_curta.feature) |
| Monitor / Nova licença | MONITOR-CT15 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct15_nova_licenca_usuarios_obrigatorio.feature) |
| Monitor / Nova licença | MONITOR-CT16 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct16_nova_licenca_contrato_obrigatorio.feature) |
| Monitor / Nova licença | MONITOR-CT17 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct17_nova_licenca_usuarios_negativos.feature) |
| Monitor / Nova licença | MONITOR-CT18 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct18_nova_licenca_auditar_campos_licenca.feature) |
| Monitor / Nova licença | MONITOR-CT19 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct19_nova_licenca_preencher_campos_gerais.feature) |
| Monitor / Nova licença | MONITOR-CT20 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct20_nova_licenca_variar_preenchimento.feature) |
| Monitor / Nova licença | MONITOR-CT21 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct21_nova_licenca_datas_e_faturamento.feature) |
| Monitor / Nova licença | MONITOR-CT22 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct22_nova_licenca_campo_monetario.feature) |
| Monitor / Nova licença | MONITOR-CT23 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct23_nova_licenca_preenchimento_geral_datas_valores.feature) |
| Monitor / Nova licença | MONITOR-CT24 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct24_nova_licenca_preenchimento_total_a.feature) |
| Monitor / Nova licença | MONITOR-CT25 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct25_nova_licenca_preenchimento_total_b_e_datas.feature) |
| Monitor / Nova licença | MONITOR-CT26 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct26_nova_licenca_campos_bloqueados.feature) |
| Monitor / Nova licença | MONITOR-CT27 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct27_nova_licenca_auditoria_demonstracao.feature) |
| Monitor / Nova licença | MONITOR-CT28 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct28_nova_licenca_auditoria_locacao.feature) |
| Monitor / Nova licença | MONITOR-CT29 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct29_nova_licenca_auditoria_venda.feature) |
| Monitor / Nova licença | MONITOR-CT30 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct30_nova_licenca_auditoria_servicos.feature) |
| Monitor / Nova licença | MONITOR-CT31 | [Abrir caso](../Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct31_nova_licenca_auditar_abas_prime.feature) |
