# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT07 - Consultar contratos pelo período de Liberação
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos por data de "Liberação" entre "01/02/2024" e "29/02/2024"
    Então os resultados do monitor respeitam o período de "Liberação"
