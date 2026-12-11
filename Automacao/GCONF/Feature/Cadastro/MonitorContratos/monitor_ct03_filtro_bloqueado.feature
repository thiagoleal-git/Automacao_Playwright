# language: pt
@monitor @positivo @leitura
Funcionalidade: Cadastro - MonitorContratos - Consultar contratos na situação Bloqueado

  Cenário: MONITOR-CT03 - Consultar contratos na situação Bloqueado
    Dado que acesso o Monitor de Contratos no GCONF
    Quando seleciono a situação "Bloqueado" do contrato
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
