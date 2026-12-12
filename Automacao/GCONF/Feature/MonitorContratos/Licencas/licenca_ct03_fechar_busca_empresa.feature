# language: pt
@licencas @positivo @consulta
Funcionalidade: Monitor de Contratos - Licenças - Fechar busca de empresas sem inclusão

  Cenário: LICENCA-CT03 - Fechar busca de empresas sem inclusão
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E abro a pesquisa de empresa para incluir na licença
    E fecho a pesquisa de empresas sem selecionar registros
    Então o cadastro de licença deve continuar aberto
