# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT02 - Buscar pelo número exato da licença
    Dado que a licença sintética do Monitor está configurada
    E que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco pelo número configurado da licença de teste
    Então o monitor apresenta somente a licença de teste consultada
