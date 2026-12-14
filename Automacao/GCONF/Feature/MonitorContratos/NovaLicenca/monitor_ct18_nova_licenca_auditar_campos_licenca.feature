# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @auditoria @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - Inventário dos campos do formulário Nova Licença

  Cenário: MONITOR-CT18 - Nova licença - Identificar campos gerais antes do preenchimento
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E inventario os campos disponíveis do formulário Nova Licença
    Então os oito campos gerais identificados na automação devem constar no inventário
