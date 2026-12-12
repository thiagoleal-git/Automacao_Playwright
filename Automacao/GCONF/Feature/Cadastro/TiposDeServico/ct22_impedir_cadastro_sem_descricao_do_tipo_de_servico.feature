# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT22 - Impedir o cadastro de um tipo de serviço sem descrição
    Quando tento salvar um novo tipo de serviço sem informar a descrição
    Então o formulário de tipo de serviço deve indicar que a descrição é obrigatória
