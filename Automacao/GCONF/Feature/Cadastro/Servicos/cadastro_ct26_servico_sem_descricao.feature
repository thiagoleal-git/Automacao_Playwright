# language: pt
@negativo @validacao-negativa
@servicos
Funcionalidade: Cadastro - Servicos - Validar obrigatoriedade da descrição de serviço

  Cenário: CADASTRO-CT26 - Validar obrigatoriedade da descrição de serviço
    Dado que acesso o cadastro de serviços no GCONF
    Quando inicio novo serviço sem descrição
    E tento salvar serviço sem descrição
    Então a descrição do serviço deve ser exigida
