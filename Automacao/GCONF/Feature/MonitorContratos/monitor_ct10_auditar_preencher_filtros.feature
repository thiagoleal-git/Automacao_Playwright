# language: pt
@negativo @exploratorio
@monitor @preenchimento-prioritario @consulta @sem-escrita @p0
Funcionalidade: Inventariar filtros e exercitar preenchimento do Monitor de Contratos

  Cenário: MONITOR-CT10 - Conferir filtros de pesquisa e aplicar uma situação conhecida
    Dado que acesso o Monitor de Contratos no GCONF
    Quando inventario os campos de filtro do Monitor de Contratos
    E seleciono a situação "Ativo" do contrato
    E pesquiso contratos com os filtros selecionados
    Então a grade do monitor deve continuar disponível
    E o inventário dos filtros do Monitor deve estar disponível
