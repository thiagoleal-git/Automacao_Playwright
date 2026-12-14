# language: pt
@negativo @exploratorio
@nova-licenca
Funcionalidade: Monitor de Contratos - Nova licença - Pesquisar empresa com apenas um caractere

  Cenário: MONITOR-CT13 - Nova licença - Pesquisar empresa com apenas um caractere
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E abro a pesquisa de empresa para incluir na licença
    E pesquiso empresa com menos de três caracteres
    Então nenhuma empresa não correspondente deve ser incluída automaticamente
