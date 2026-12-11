# language: pt
@monitor @positivo @leitura
Funcionalidade: Cadastro - MonitorContratos - Limpar filtros avançados do monitor

  Cenário: MONITOR-CT08 - Limpar filtros avançados do monitor
    Dado que acesso o Monitor de Contratos no GCONF
    Quando abro os filtros da grade do monitor
    E limpo os filtros da grade do monitor
    Então a grade do monitor deve continuar disponível
