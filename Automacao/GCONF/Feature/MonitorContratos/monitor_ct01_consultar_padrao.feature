# language: pt
@consulta-positiva 
@monitor @positivo @leitura
Funcionalidade: Monitor de Contratos - Consultar monitor com filtros padrão

  Cenário: MONITOR-CT01 - Consultar monitor com filtros padrão
    Dado que acesso o Monitor de Contratos no GCONF
    Quando consulto contratos sem alterar os filtros
    Então o monitor deve apresentar uma grade ou estado vazio sem erro
