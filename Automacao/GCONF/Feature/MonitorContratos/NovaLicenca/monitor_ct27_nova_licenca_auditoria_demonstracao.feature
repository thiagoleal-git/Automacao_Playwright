# language: pt
@negativo @exploratorio
@nova-licenca @auditoria-condicional @preenchimento-prioritario @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - auditoria condicional Demonstração

  Cenário: MONITOR-CT27 - Nova licença - Auditar Prime e campos condicionais para Demonstração
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E audito os campos da Nova licença para o tipo "Demonstração" sem gravar
    Então devo possuir evidências das combinações condicionais sem salvar licença
