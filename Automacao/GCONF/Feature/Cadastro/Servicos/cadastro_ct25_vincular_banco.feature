# language: pt
@positivo @cadastro-positivo
@servicos @escrita
Funcionalidade: Cadastro - Servicos - Cadastrar banco vinculado a serviço criado no teste

  Cenário: CADASTRO-CT25 - Cadastrar banco vinculado a serviço criado no teste
    Dado que acesso o cadastro de serviços no GCONF
    Quando cadastro um novo serviço com configuração de log e tempo dinâmicos
    E salvo o serviço cadastrado
    E reabro o serviço criado nesta execução
    E abro a inclusão de banco para o serviço
    E configuro um banco de dados de homologação com dados variados
    E configuro os dias de execução do banco
    E salvo o banco de dados do serviço
    Então o banco cadastrado deve aparecer vinculado ao serviço
