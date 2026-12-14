# language: pt
@negativo @validacao-negativa
@tipos-servico
Funcionalidade: Cadastro - TiposServico - Rejeitar e-mail de notificação malformado

  Cenário: CADASTRO-CT21 - Rejeitar e-mail de notificação malformado
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preencho e-mail inválido no novo tipo de serviço
    E tento salvar o tipo de serviço com e-mail inválido
    Então o e-mail inválido deve ser sinalizado
