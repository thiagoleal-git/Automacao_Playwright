# language: pt
@licencas @negativo @exploratorio @escrita
Funcionalidade: Monitor de Contratos - Licenças - Rejeitar quantidade negativa de usuários

  Cenário: LICENCA-CT06 - Rejeitar quantidade negativa de usuários
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E tento salvar licença com quantidade negativa de usuários
    Então a quantidade negativa de usuários deve ser rejeitada
