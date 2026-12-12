# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT18 - Buscar uma licença inexistente pelo número
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco pelo número sintético de uma licença ausente
    Então o monitor apresenta a grade sem licenças para o número sintético
