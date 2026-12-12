# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT04 - Consultar contratos na situação Cancelado
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos na situação "Cancelado"
    Então os resultados do monitor respeitam a situação "Cancelado"
