# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT03 - Consultar contratos na situação Bloqueado
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos na situação "Bloqueado"
    Então os resultados do monitor respeitam a situação "Bloqueado"
