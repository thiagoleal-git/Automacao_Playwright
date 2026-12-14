# language: pt
@positivo @cadastro-positivo
@servicos @escrita
Funcionalidade: Cadastro - Servicos - Reabrir serviço e conferir campos gerais

  Cenário: CADASTRO-CT23 - Reabrir serviço e conferir campos gerais
    Dado que acesso o cadastro de serviços no GCONF
    Quando cadastro um novo serviço com configuração de log e tempo dinâmicos
    E salvo o serviço cadastrado
    E reabro o serviço criado nesta execução
    Então o serviço deve manter seus dados gerais
