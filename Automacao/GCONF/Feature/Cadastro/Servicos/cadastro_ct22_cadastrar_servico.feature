# language: pt
@positivo @cadastro-positivo
@servicos @escrita
Funcionalidade: Cadastro - Servicos - Cadastrar serviço com dados dinâmicos e log

  Cenário: CADASTRO-CT22 - Cadastrar serviço com dados dinâmicos e log
    Dado que acesso o cadastro de serviços no GCONF
    Quando cadastro um novo serviço com configuração de log e tempo dinâmicos
    E salvo o serviço cadastrado
    Então o novo serviço deve estar disponível na grade
