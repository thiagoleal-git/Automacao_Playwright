# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT06 - Consultar contratos na situação Ativo
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos na situação "Ativo"
    Então os resultados do monitor respeitam a situação "Ativo"
