# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT16 - Editar os dados gerais de um tipo de serviço
    Quando cadastro um tipo de serviço com situação "Ativo"
    E altero a descrição, o procedimento e o e-mail do tipo de serviço
    Então o tipo de serviço reaberto deve mostrar os dados gerais informados
