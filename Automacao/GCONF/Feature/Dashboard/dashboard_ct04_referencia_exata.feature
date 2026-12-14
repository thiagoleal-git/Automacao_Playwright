# language: pt
@consulta-positiva 
@dashboard @positivo @consulta @p0
Funcionalidade: Pesquisa por licença com referência conhecida

  Cenário: DASHBOARD-CT04 - Consultar identificação exata e detalhes da licença
    Dado que estou no Dashboard do GCONF
    Quando seleciono uma licença com identificação exata de referência
    Então a licença exata selecionada deve apresentar seus detalhes
