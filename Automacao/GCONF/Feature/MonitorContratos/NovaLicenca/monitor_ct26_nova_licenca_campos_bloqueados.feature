# language: pt
@negativo @validacao-negativa
@nova-licenca @preenchimento-prioritario @auditoria @sem-escrita @p1
Funcionalidade: Monitor de Contratos - Nova licença - proteção dos campos calculados e informativos

  Cenário: MONITOR-CT26 - Nova licença - Validar os 15 campos desabilitados sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    Então os quinze controles bloqueados devem permanecer desabilitados
