# language: pt
@negativo @exploratorio
@nova-licenca @auditoria-condicional @preenchimento-prioritario @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - auditoria condicional Locação

  Cenário: MONITOR-CT28 - Nova licença - Auditar Prime e campos condicionais para Locação
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E audito os campos da Nova licença para o tipo "Locação" sem gravar
    Então devo possuir evidências das combinações condicionais sem salvar licença
