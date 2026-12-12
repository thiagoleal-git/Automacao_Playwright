# language: pt
@licencas @negativo @exploratorio
Funcionalidade: Monitor de Contratos - Licenças - Pesquisar empresa com apenas um caractere

  Cenário: LICENCA-CT02 - Pesquisar empresa com apenas um caractere
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E abro a pesquisa de empresa para incluir na licença
    E pesquiso empresa com menos de três caracteres
    Então nenhuma empresa não correspondente deve ser incluída automaticamente
