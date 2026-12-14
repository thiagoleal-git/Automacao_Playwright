# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @cadastro @sem-escrita @p1
Funcionalidade: Monitor de Contratos - Nova licença - Variação da ordem de preenchimento dos campos gerais

  Cenário: MONITOR-CT20 - Nova licença - Variar preenchimento e conferir os campos gerais sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E preencho todos os campos gerais mapeados da licença na variação "B"
    Então os dados gerais preenchidos devem permanecer no formulário
    E nenhuma ação de salvamento da licença deve ter sido executada
