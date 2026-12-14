# language: pt
@negativo @exploratorio
@monitor @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Monitor de Contratos - preenchimento integrado dos filtros principais

  Cenário: MONITOR-CT11 - Preencher entidade, licença, período e situação no mesmo formulário
    Dado que acesso o Monitor de Contratos no GCONF
    Quando preencho entidade, número e intervalo de datas dos filtros principais do Monitor
    E seleciono a situação "Ativo" do contrato
    Então os filtros principais devem manter os dados preenchidos
    E a grade do monitor deve continuar disponível
