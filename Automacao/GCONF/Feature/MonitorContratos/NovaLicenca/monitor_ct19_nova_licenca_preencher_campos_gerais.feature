# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @cadastro @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - Preenchimento amplo dos campos gerais de uma Nova Licença

  Cenário: MONITOR-CT19 - Nova licença - Preencher e conferir os oito campos gerais sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E preencho todos os campos gerais mapeados da licença na variação "A"
    Então os dados gerais preenchidos devem permanecer no formulário
    E nenhuma ação de salvamento da licença deve ter sido executada
