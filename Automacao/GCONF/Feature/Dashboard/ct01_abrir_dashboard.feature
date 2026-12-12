# language: pt
@dashboard
Funcionalidade: Dashboard do GCONF

  Cenário: DASHBOARD-CT01 - Abrir o Dashboard e acessar a pesquisa de licenças
    Dado que estou logado no GCONF
    Quando abro o Dashboard pelo menu
    Então a pesquisa de licenças deve estar disponível
