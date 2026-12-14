# language: pt
@validacao-negativa 
@dashboard @negativo
Funcionalidade: Dashboard - Pesquisar licença inexistente sem resultado falso

  Cenário: DASHBOARD-CT02 - Pesquisar licença inexistente sem resultado falso
    Dado que estou no Dashboard do GCONF
    Quando pesquiso uma licença inexistente com identificador aleatório
    Então não deve aparecer uma licença com o identificador inexistente
