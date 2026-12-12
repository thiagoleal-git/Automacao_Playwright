# language: pt
@servicos
Funcionalidade: Rascunho da agenda de um serviço

  Cenário: CADASTRO-CT28 - Configurar dias úteis e horário no rascunho da agenda
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando cadastro um serviço com dados sintéticos
    E abro o rascunho de um banco de dados no serviço criado
    E ativo o controle por dia e horário para "dias úteis"
    Então o rascunho da agenda mostra os horários informados
