# language: pt
@positivo @consulta-positiva
@monitor @leitura
Funcionalidade: Monitor de Contratos - Consultar monitor por empresa de homologação

  Cenário: MONITOR-CT06 - Consultar monitor por empresa de homologação
    Dado que acesso o Monitor de Contratos no GCONF
    Quando filtro contratos por entidade de homologação
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
