# language: pt
@servicos
Funcionalidade: Rascunho da agenda de um serviço

  Cenário: CADASTRO-CT29 - Desativar e reativar os campos da agenda no rascunho
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando cadastro um serviço com dados sintéticos
    E abro o rascunho de um banco de dados no serviço criado
    E ativo o controle por dia e horário para "fim de semana"
    Então o rascunho da agenda mostra os horários informados
    Quando desativo o controle por dia e horário
    Então os horários não podem ser alterados com a agenda desativada
    Quando ativo o controle por dia e horário para "dias úteis"
    Então o rascunho da agenda mostra os horários informados
