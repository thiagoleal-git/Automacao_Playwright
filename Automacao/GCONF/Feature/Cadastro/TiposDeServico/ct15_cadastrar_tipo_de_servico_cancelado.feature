# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT15 - Cadastrar um tipo de serviço cancelado
    Quando cadastro um tipo de serviço com situação "Cancelado"
    Então o tipo de serviço reaberto deve mostrar os dados gerais informados
