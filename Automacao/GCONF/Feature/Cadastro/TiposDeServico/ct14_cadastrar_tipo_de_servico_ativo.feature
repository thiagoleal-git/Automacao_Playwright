# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT14 - Cadastrar um tipo de serviço ativo
    Quando cadastro um tipo de serviço com situação "Ativo"
    Então o tipo de serviço reaberto deve mostrar os dados gerais informados
