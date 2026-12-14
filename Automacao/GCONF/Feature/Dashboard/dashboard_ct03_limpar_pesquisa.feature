# language: pt
@consulta-positiva 
@dashboard @positivo
Funcionalidade: Dashboard - Limpar pesquisa de licenças

  Cenário: DASHBOARD-CT03 - Limpar pesquisa de licenças
    Dado que estou no Dashboard do GCONF
    Quando pesquiso uma licença inexistente com identificador aleatório
    E limpo a pesquisa de licenças
    Então o campo de pesquisa deve permanecer acessível e vazio
