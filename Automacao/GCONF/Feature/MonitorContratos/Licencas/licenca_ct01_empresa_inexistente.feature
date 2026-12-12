# language: pt
@licencas @positivo @leitura @consulta
Funcionalidade: Monitor de Contratos - Licenças - Pesquisar empresa inexistente na nova licença

  Cenário: LICENCA-CT01 - Pesquisar empresa inexistente na nova licença
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E abro a pesquisa de empresa para incluir na licença
    E pesquiso empresa com texto inexistente
    Então a pesquisa de empresas deve informar ausência de registros
