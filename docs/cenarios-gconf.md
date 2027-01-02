# Catálogo de cenários do GCONF

O prefixo no título identifica o fluxo e o número do teste. **Login**, **Dashboard** e **Monitor de Contratos** têm sequências próprias. **Cadastro** usa uma única sequência que atravessa Documentos, Sistemas, Aplicativos, Tipos de Serviço e Serviços. Assim, `LOGIN-CT01` e `CADASTRO-CT01` são casos diferentes.

Cada link na coluna **Caso** abre o arquivo Gherkin daquele teste. Para os casos que já existiam, a coluna **Código anterior** permite localizar o mesmo cenário em evidências, cards e relatórios que usavam apenas `CTnn`.

| Caso | Código anterior | O que verifica |
| --- | --- | --- |
| [LOGIN-CT01](../Automacao/GCONF/Feature/Login/ct01_acessar_gconf_com_credenciais_validas.feature) | CT01 | Com credenciais válidas, o menu Cadastros fica disponível. |
| [LOGIN-CT02](../Automacao/GCONF/Feature/Login/ct02_rejeitar_usuario_invalido.feature) | CT02 | Uma tentativa com usuário inválido mantém a tela de login. |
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

## Tipos de Serviço

| Caso | O que verifica |
| --- | --- |
| [CADASTRO-CT14](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct14_cadastrar_tipo_de_servico_ativo.feature) | Cria um tipo ativo e compara os dados gerais informados com o cadastro reaberto. |
| [CADASTRO-CT15](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct15_cadastrar_tipo_de_servico_cancelado.feature) | Cria um tipo cancelado e verifica a situação e os dados gerais ao reabrir. |
| [CADASTRO-CT16](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct16_editar_dados_gerais_do_tipo_de_servico.feature) | Altera descrição, procedimento e e-mail e confere os dados gerais atualizados ao reabrir. |
| [CADASTRO-CT17](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct17_configurar_integracao_api_do_tipo_de_servico.feature) | Salva e reabre a configuração da integração Inventti. A conferência é da configuração na tela. |
| [CADASTRO-CT18](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct18_desativar_inventti_e_manter_validacao_de_licenca.feature) | Reabre o tipo e verifica Inventti desativada e validação de licença ativa. |
| [CADASTRO-CT19](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct19_usar_configuracao_padrao_de_agendamento.feature) | Ativa a configuração padrão, salva e confere essa opção ao reabrir. |
| [CADASTRO-CT20](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct20_configurar_agendamento_manual.feature) | Substitui a configuração padrão por dias, intervalo e horários manuais e confere a configuração salva. |
| [CADASTRO-CT21](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct21_buscar_tipo_de_servico_na_grade.feature) | Busca o nome salvo e verifica que uma busca por termo ausente deixa de mostrar o registro. |
| [CADASTRO-CT22](../Automacao/GCONF/Feature/Cadastro/TiposDeServico/ct22_impedir_cadastro_sem_descricao_do_tipo_de_servico.feature) | Tenta salvar sem descrição e verifica a indicação de que o campo é obrigatório. |

## Serviços

| Caso | O que verifica |
| --- | --- |
| [CADASTRO-CT23](../Automacao/GCONF/Feature/Cadastro/Servicos/ct23_cadastrar_servico_e_conferir_persistencia.feature) | Cria um serviço com dados sintéticos, reabre o registro e confere os dados informados. |
| [CADASTRO-CT24](../Automacao/GCONF/Feature/Cadastro/Servicos/ct24_editar_servico_e_ssl.feature) | Edita a descrição, os intervalos e Usar SSL. Reabre o serviço para comparar com a edição. |
| [CADASTRO-CT25](../Automacao/GCONF/Feature/Cadastro/Servicos/ct25_buscar_servico_e_conferir_filtro.feature) | Busca o nome gerado, verifica a ausência sob filtro incompatível e busca novamente para confirmar o retorno. |
| [CADASTRO-CT26](../Automacao/GCONF/Feature/Cadastro/Servicos/ct26_abandonar_rascunho_de_servico.feature) | Preenche um rascunho, alterna Reiniciar e Usar SSL, recarrega sem salvar e confirma a ausência do nome na grade. |
| [CADASTRO-CT27](../Automacao/GCONF/Feature/Cadastro/Servicos/ct27_preencher_rascunho_de_banco_de_dados.feature) | Abre um rascunho de banco, confere os dados fictícios do formulário e mantém o banco desabilitado e sem cliente. |
| [CADASTRO-CT28](../Automacao/GCONF/Feature/Cadastro/Servicos/ct28_alternar_controle_por_dia_e_horario.feature) | Confere horários em fim de semana e dias úteis, bloqueio de edição com a agenda desativada e reativação. Consolida a verificação anterior de dias úteis. |

## Dashboard

| Caso | O que verifica |
| --- | --- |
| [DASHBOARD-CT01](../Automacao/GCONF/Feature/Dashboard/ct01_abrir_dashboard.feature) | Abre o Dashboard pelo menu e verifica que a pesquisa de licenças está disponível. |
| [DASHBOARD-CT02](../Automacao/GCONF/Feature/Dashboard/ct02_pesquisar_licenca_inexistente.feature) | Pesquisa um termo sintético e verifica a indicação de que não há opções. |
| [DASHBOARD-CT03](../Automacao/GCONF/Feature/Dashboard/ct03_consultar_licenca_de_homologacao.feature) | Usa a licença sintética configurada, seleciona a opção e confere a identificação e as seções de dados exibidas. |

## Monitor de Contratos — Consulta

| Caso | O que verifica |
| --- | --- |
| [MONITOR-CONTRATOS-CT01](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct01_consultar_sem_restricoes.feature) | Executa a consulta sem restrições de empresa, licença ou situação e verifica o estado retornado pela grade. |
| [MONITOR-CONTRATOS-CT02](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct02_buscar_por_licenca.feature) | Com número de contrato e ID configurados, consulta o contrato e exige a licença correspondente na grade. O caso fica ignorado quando faltar a massa. |
| [MONITOR-CONTRATOS-CT03](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct03_filtrar_situacao_bloqueado.feature) | Aplica Bloqueado pelo cabeçalho e exige linhas com a situação selecionada. |
| [MONITOR-CONTRATOS-CT04](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct04_filtrar_situacao_cancelado.feature) | Aplica Cancelado pelo cabeçalho e exige linhas com a situação selecionada. |
| [MONITOR-CONTRATOS-CT05](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct05_filtrar_situacao_pendente.feature) | Aplica Pendente pelo cabeçalho e exige linhas com a situação selecionada. |
| [MONITOR-CONTRATOS-CT06](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct06_filtrar_situacao_ativo.feature) | Aplica Ativo pelo cabeçalho e exige linhas com a situação selecionada. |
| [MONITOR-CONTRATOS-CT07](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct07_filtrar_data_liberacao.feature) | Aplica o período de liberação e compara as datas das linhas quando a grade expõe a coluna. |
| [MONITOR-CONTRATOS-CT08](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct08_filtrar_data_vencimento.feature) | Aplica o período de vencimento e compara as datas das linhas quando a grade expõe a coluna. |
| [MONITOR-CONTRATOS-CT09](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct09_filtrar_data_emissao.feature) | Aplica o período de emissão e compara as datas das linhas quando a grade expõe a coluna. |
| [MONITOR-CONTRATOS-CT18](../Automacao/GCONF/Feature/MonitorDeContratos/Consulta/ct18_buscar_licenca_inexistente.feature) | Pesquisa pelo número sintético de um contrato ausente e verifica que a grade fica vazia. |

## Monitor de Contratos — Licenças

| Caso | O que verifica |
| --- | --- |
| [MONITOR-CONTRATOS-CT10](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct10_impedir_gravacao_sem_dados_obrigatorios.feature) | Verifica o bloqueio da gravação de uma licença incompleta. Se o botão aceitar clique, o cenário intercepta as requisições de escrita. |
| [MONITOR-CONTRATOS-CT11](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct11_alternar_tipo_de_licenca.feature) | Alterna entre Demonstração, Locação, Venda e Serviços e confere Serviços no rascunho. |
| [MONITOR-CONTRATOS-CT12](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct12_preencher_hospedagem_e_usuarios.feature) | Preenche hospedagem e quantidade de usuários e confere os valores no rascunho. |
| [MONITOR-CONTRATOS-CT13](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct13_alternar_status_da_licenca.feature) | Alterna entre Homologado e Em Implantação e confirma a volta a Homologado. |
| [MONITOR-CONTRATOS-CT14](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct14_preencher_contrato_e_data.feature) | Preenche número, série e data fictícios e confere os valores no formulário. |
| [MONITOR-CONTRATOS-CT15](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct15_pesquisar_empresa_inexistente.feature) | Pesquisa uma empresa sintética inexistente e confere o estado sem resultados. |
| [MONITOR-CONTRATOS-CT16](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct16_voltar_e_descartar_rascunho.feature) | Confere que Voltar preserva a quantidade no rascunho e que Descartar elimina esse valor ao abrir um novo. |
| [MONITOR-CONTRATOS-CT17](../Automacao/GCONF/Feature/MonitorDeContratos/Licencas/ct17_alternar_segmento_e_prime.feature) | Alterna Food, Serviços e Distribuição e verifica o segmento final com Prime marcado. |

### Ciclo completo de contrato

| Caso | O que verifica |
| --- | --- |
| [MONITOR-CONTRATOS-CT19](../Automacao/GCONF/Feature/MonitorDeContratos/CicloDeContrato/ct19_criar_editar_publicar_reajustar_e_comissionar.feature) | Cria uma licença com contrato sintético, consulta pelo número do contrato e confere o ID gerado, edita e confere os usuários, vincula o documento da rodada, publica, confirma a situação Ativo e verifica o reajuste, salva a comissão e a verifica após recarregar. Exige a [massa configurada para homologação](ciclo-contrato-gconf.md). |

## Menus e consultas de estrutura

A suíte reúne 58 casos. O [esquema de navegação](../Automacao/GCONF/Feature/Menus/consultar_menus.feature) adiciona seis verificações de leitura aos 52 casos anteriores. A auditoria das áreas e suas limitações está no [relatório da regressão](regressao-gconf.md).

## Condições dos testes

- **Documentos.** A verificação de ausência e exclusão usa a grade completa. Rode o caso sem outra execução simultânea do mesmo fluxo. O cenário usa apenas os documentos criados naquela execução nas ações de exclusão.
- **Aplicativos.** Os casos usam o sistema de teste `Everest Test`. Grupo e categoria variam entre as opções habilitadas, quando disponíveis em homologação. Os perfis cobrem flags distintas de catálogo, ADS, Data Center, licença e listagem e usam faixas diferentes de preço e adicional. Cada execução gera um identificador próprio `QA APP` para localizar o registro. Os casos positivos podem manter cadastros no ambiente para conferência posterior.
- **Variabilidade.** A ordem dos campos independentes varia por execução. Use a semente no relatório para repetir a ordem no mesmo caso e grupo de campos. Consulte o [README](../README.md#repetir-a-ordem-de-preenchimento).

## Cobertura das áreas da gravação

Antes desta ampliação, a suíte tinha 15 casos de Login, Documentos, Sistemas e Aplicativos. Esses casos foram mantidos. A ampliação original adicionou 37 casos, chegando a 52; após a consolidação do cenário redundante de agenda, essa etapa possui 36 casos e 51 cenários no total antes do CT19.

| Nova área | O que é comparado no teste | O que ainda exige validação |
| --- | --- | --- |
| Dashboard (3 casos) | Disponibilidade da busca, retorno vazio para termo ausente e identificação da licença sintética selecionada. | A consulta positiva depende da massa de homologação configurada. |
| Tipos de Serviço (9 casos) | Dados informados e opções antes de gravar, dados persistidos ao reabrir e estados de busca e de campo obrigatório. | A tela de integração não comprova comunicação com a API externa. |
| Serviços (6 casos) | Registro sintético antes e depois da gravação ou edição, inclusão e remoção da linha pelo filtro e ausência do rascunho descartado. | Banco e agenda são verificados no formulário. Persistência, ativação e teste de conexão de um banco exigem massa sintética explícita e validação em homologação. |
| Consulta de contratos (10 casos) | Filtros escolhidos, retorno vazio ou linhas exibidas, e valores da coluna quando disponível. | Resultados vazios e colunas de data ocultas limitam a comparação por linha. Impressão e filtros avançados ainda precisam de evidência. |
| Licenças (8 casos) | Campos e seleções do rascunho, busca sintética de empresa, bloqueio de gravação incompleta e diferença entre Voltar e Descartar. | Emissão, edição persistente, ativação, vínculo com clientes, tributação e faturamento exigem massa sintética explícita e validação em homologação. |

## Histórico de homologação

Na rodada anterior à reorganização, as falhas reportadas nos códigos antigos **CT09**, **CT11** e **CT12** correspondem agora a **CADASTRO-CT07**, **CADASTRO-CT09** e **CADASTRO-CT10**. Esse resultado pertence à versão executada naquela rodada. A troca de nomes preserva o significado e as verificações de cada caso. Uma nova execução em homologação é necessária para afirmar o estado da rodada atual.

Em interfaces simuladas no Chromium, passaram os três casos do Dashboard, os oito casos de rascunho de licença e as consultas do Monitor sem filtros, com licença de teste e com número ausente. Esses casos fazem parte da ampliação de 15 para 52. O CT19 eleva a suíte consolidada a 52 cenários e foi executado em homologação. Consulte o [relatório da regressão](regressao-gconf.md) para verificar o resultado por etapa.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>

## Auditoria de redundância (14/12/2026)

Foram revisadas as 53 especificações Gherkin do GCONF. O antigo `CADASTRO-CT28` (`ct28_configurar_agenda_no_rascunho.feature`) repetia a verificação de dias úteis e horários já realizada no último passo do antigo `CADASTRO-CT29`. A cobertura foi consolidada no cenário mais abrangente, renumerado como `CADASTRO-CT28`.

Após a consolidação, são **52 cenários**: 28 de Cadastro, 19 de Monitor de Contratos, 3 de Dashboard e 2 de Login. O prefixo identifica a sequência própria de cada fluxo. Casos com a mesma preparação foram mantidos quando verificam resultados distintos. Os testes de rascunho não comprovam persistência. A auditoria estática não equivale à execução integral em homologação.

Os filtros de data do Monitor (CT07, CT08 e CT09) foram reforçados para não registrar aprovação sem linhas e coluna de data comparáveis: quando não há evidência suficiente, o Playwright sinaliza o teste como ignorado, não aprovado. Os quatro filtros de situação usam o cabeçalho da grade e exigem pelo menos uma linha comparável.

