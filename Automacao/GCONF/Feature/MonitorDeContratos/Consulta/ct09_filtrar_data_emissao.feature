# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT09 - Consultar contratos pelo período de Emissão
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos por data de "Emissão" entre "01/11/2018" e "30/11/2018"
    Então os resultados do monitor respeitam o período de "Emissão"
