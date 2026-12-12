# language: pt
@dashboard
Funcionalidade: Dashboard do GCONF

  Cenário: DASHBOARD-CT02 - Pesquisar uma licença inexistente
    Dado que estou logado no GCONF
    Quando abro o Dashboard pelo menu
    E pesquiso por um termo sintético sem licença correspondente
    Então a pesquisa deve informar que não há opções de licença
