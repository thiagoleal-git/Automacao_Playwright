# language: pt
@consulta-positiva 
@dashboard @positivo
Funcionalidade: Dashboard - Consultar detalhes de licença encontrada

  Cenário: DASHBOARD-CT01 - Consultar detalhes de licença encontrada
    Dado que estou no Dashboard do GCONF
    Quando pesquiso uma licença com o termo de homologação
    Então a pesquisa deve apresentar uma opção correspondente ao termo
    Quando seleciono a primeira licença encontrada
    Então a visualização deve apresentar dados da licença
