# language: pt
@negativo @validacao-negativa
@servicos
Funcionalidade: Cadastro - Servicos - Rejeitar intervalo de controle negativo

  Cenário: CADASTRO-CT27 - Rejeitar intervalo de controle negativo
    Dado que acesso o cadastro de serviços no GCONF
    Quando informo minutos negativos para o serviço
    E tento salvar serviço com intervalo negativo
    Então o intervalo negativo deve ser recusado
