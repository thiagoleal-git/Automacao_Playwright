# language: pt
@licencas @preenchimento-prioritario @cadastro @sem-escrita @p1
Funcionalidade: Variação da ordem de preenchimento dos campos gerais

  Cenário: LICENCA-CT09 - Variar preenchimento e conferir os campos gerais sem salvar
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E preencho todos os campos gerais mapeados da licença na variação "B"
    Então os dados gerais preenchidos devem permanecer no formulário
    E nenhuma ação de salvamento da licença deve ter sido executada
