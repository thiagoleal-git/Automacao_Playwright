# language: pt
@positivo @cadastro-positivo
@servicos @escrita
Funcionalidade: Cadastro - Servicos - Editar SSL do serviço e conferir persistência

  Cenário: CADASTRO-CT24 - Editar SSL do serviço e conferir persistência
    Dado que acesso o cadastro de serviços no GCONF
    Quando cadastro um novo serviço com configuração de log e tempo dinâmicos
    E salvo o serviço cadastrado
    E reabro o serviço criado nesta execução
    E alterno a opção de SSL para "marcado" e salvo
    Então a opção SSL deve permanecer conforme a edição
