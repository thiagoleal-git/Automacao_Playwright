# language: pt
@positivo @cadastro-positivo
@tipos-servico @escrita
Funcionalidade: Cadastro - TiposServico - Configurar agendamento manual de tipo de serviço

  Cenário: CADASTRO-CT19 - Configurar agendamento manual de tipo de serviço
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preparo um novo tipo de serviço com dados aleatórios válidos
    E salvo o tipo de serviço
    E reabro o tipo de serviço gerado nesta execução
    E configuro agendamento manual para os dias "SEG,QUA,SEX" e horário "08:30" a "18:00"
    E altero o tipo de serviço e salvo
    Então o tipo de serviço deve aparecer na listagem
