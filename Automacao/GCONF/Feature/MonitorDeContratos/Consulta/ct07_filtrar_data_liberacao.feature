# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT07 - Consultar contratos pelo período de Liberação
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos por data de "Liberação" entre "01/11/2019" e "30/11/2019"
    Então os resultados do monitor respeitam o período de "Liberação"
