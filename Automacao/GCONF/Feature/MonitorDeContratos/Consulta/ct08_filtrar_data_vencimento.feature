# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT08 - Consultar contratos pelo período de Vencimento
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco contratos por data de "Vencimento" entre "29/02/2020" e "30/04/2020"
    Então os resultados do monitor respeitam o período de "Vencimento"
