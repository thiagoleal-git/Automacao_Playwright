# language: pt
@positivo @cadastro-positivo
@tipos-servico @escrita
Funcionalidade: Cadastro - TiposServico - Cadastrar tipo de serviço e validar a listagem

  Cenário: CADASTRO-CT14 - Cadastrar tipo de serviço e validar a listagem
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preparo um novo tipo de serviço com dados aleatórios válidos
    E salvo o tipo de serviço
    Então o tipo de serviço deve aparecer na listagem
