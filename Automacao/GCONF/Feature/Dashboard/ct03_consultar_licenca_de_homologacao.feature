# language: pt
@dashboard
Funcionalidade: Dashboard do GCONF

  Cenário: DASHBOARD-CT03 - Consultar os dados de uma licença de homologação
    Dado que a licença sintética do Dashboard está configurada
    E que estou logado no GCONF
    Quando abro o Dashboard pelo menu
    E pesquiso e seleciono a licença sintética
    Então o Dashboard deve mostrar os dados da licença selecionada
