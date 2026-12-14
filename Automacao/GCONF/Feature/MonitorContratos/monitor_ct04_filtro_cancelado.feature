# language: pt
@consulta-positiva 
@monitor @positivo @leitura
Funcionalidade: Monitor de Contratos - Consultar contratos na situação Cancelado

  Cenário: MONITOR-CT04 - Consultar contratos na situação Cancelado
    Dado que acesso o Monitor de Contratos no GCONF
    Quando seleciono a situação "Cancelado" do contrato
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
