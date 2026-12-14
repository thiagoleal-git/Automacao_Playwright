# language: pt
@consulta-positiva 
@monitor @positivo @leitura
Funcionalidade: Monitor de Contratos - Consultar contratos na situação Ativo

  Cenário: MONITOR-CT02 - Consultar contratos na situação Ativo
    Dado que acesso o Monitor de Contratos no GCONF
    Quando seleciono a situação "Ativo" do contrato
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
