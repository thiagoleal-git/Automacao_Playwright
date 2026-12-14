# language: pt
@positivo @consulta-positiva
@monitor @leitura
Funcionalidade: Monitor de Contratos - Consultar monitor com número provavelmente inexistente

  Cenário: MONITOR-CT07 - Consultar monitor com número provavelmente inexistente
    Dado que acesso o Monitor de Contratos no GCONF
    Quando informo um número de licença sem resultados prováveis
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
