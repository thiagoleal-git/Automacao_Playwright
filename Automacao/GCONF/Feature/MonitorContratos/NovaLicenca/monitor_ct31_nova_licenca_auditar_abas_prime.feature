# language: pt
@nova-licenca @negativo @exploratorio @auditoria-abas @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - Inventário das abas para cadastro integral

  Cenário: MONITOR-CT31 - Nova licença - Auditar abas e campos condicionais antes do cadastro completo
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E audito abas e campos condicionais da Nova licença sem salvar
    Então todas as abas devem ter inventários comparáveis para Prime N e S
