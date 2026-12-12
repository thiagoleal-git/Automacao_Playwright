# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT05 - Consultar contratos na situação Pendente
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos na situação "Pendente"
    Então os resultados do monitor respeitam a situação "Pendente"
