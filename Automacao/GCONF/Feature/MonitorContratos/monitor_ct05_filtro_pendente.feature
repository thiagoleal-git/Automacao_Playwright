# language: pt
@positivo @consulta-positiva
@monitor @leitura
Funcionalidade: Monitor de Contratos - Consultar contratos na situação Pendente

  Cenário: MONITOR-CT05 - Consultar contratos na situação Pendente
    Dado que acesso o Monitor de Contratos no GCONF
    Quando seleciono a situação "Pendente" do contrato
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
