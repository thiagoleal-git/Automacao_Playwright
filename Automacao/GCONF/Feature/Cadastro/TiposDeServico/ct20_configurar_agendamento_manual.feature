# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT20 - Trocar a configuração padrão por agendamento manual
    Quando cadastro um tipo de serviço com situação "Ativo"
    E salvo o agendamento do tipo de serviço com a configuração padrão
    E substituo a configuração padrão por dias, intervalo e horários de execução
    Então o tipo de serviço reaberto deve mostrar o agendamento manual informado
