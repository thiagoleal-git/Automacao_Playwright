# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT02 - Buscar pelo número do contrato e identificar a licença
    Dado que o contrato e a licença de teste do Monitor estão configurados
    E que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco pelo número configurado do contrato de teste
    Então o monitor apresenta o contrato e a licença de teste consultados

