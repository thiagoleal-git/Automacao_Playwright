# language: pt
@licencas @preenchimento-prioritario @cadastro @sem-escrita @p0
Funcionalidade: Preenchimento amplo dos campos gerais de uma Nova Licença

  Cenário: LICENCA-CT08 - Preencher e conferir os oito campos gerais sem salvar
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E preencho todos os campos gerais mapeados da licença na variação "A"
    Então os dados gerais preenchidos devem permanecer no formulário
    E nenhuma ação de salvamento da licença deve ter sido executada
