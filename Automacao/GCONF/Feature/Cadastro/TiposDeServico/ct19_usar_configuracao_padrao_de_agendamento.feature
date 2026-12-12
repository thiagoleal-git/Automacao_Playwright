# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT19 - Usar a configuração padrão de agendamento
    Quando cadastro um tipo de serviço com situação "Ativo"
    E salvo o agendamento do tipo de serviço com a configuração padrão
    Então o tipo de serviço reaberto deve usar a configuração padrão de agendamento
