# Catálogo de cenários do GCONF

O prefixo no título identifica o fluxo e o número do teste. **Login** tem sua própria sequência. **Cadastro** usa uma única sequência que atravessa Documentos, Sistemas e Aplicativos. Assim, `LOGIN-CT01` e `CADASTRO-CT01` são casos diferentes.

Cada link na coluna **Caso** abre o arquivo Gherkin daquele teste. A coluna **Código anterior** permite localizar o mesmo cenário em evidências, cards e relatórios que usavam apenas `CTnn`.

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

## Condições dos testes

- **Documentos.** A verificação de ausência e exclusão usa a grade completa. Rode o caso sem outra execução simultânea do mesmo fluxo. O cenário usa apenas os documentos criados naquela execução nas ações de exclusão.
- **Aplicativos.** Os casos usam o sistema de teste `Everest Test`. Grupo e categoria variam entre as opções habilitadas, quando disponíveis em homologação. Os perfis cobrem flags distintas de catálogo, ADS, Data Center, licença e listagem e usam faixas diferentes de preço e adicional. Cada execução gera um identificador próprio `QA APP` para localizar o registro. Os casos positivos podem manter cadastros no ambiente para conferência posterior.
- **Variabilidade.** A ordem dos campos independentes varia por execução. Use a semente no relatório para repetir a ordem no mesmo caso e grupo de campos. Consulte o [README](../README.md#repetir-a-ordem-de-preenchimento).

## Histórico de homologação

Na rodada anterior à reorganização, as falhas reportadas nos códigos antigos **CT09**, **CT11** e **CT12** correspondem agora a **CADASTRO-CT07**, **CADASTRO-CT09** e **CADASTRO-CT10**. Esse resultado pertence à versão executada naquela rodada. A troca de nomes preserva o significado e as verificações de cada caso. Uma nova execução em homologação é necessária para afirmar o estado da rodada atual.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>
