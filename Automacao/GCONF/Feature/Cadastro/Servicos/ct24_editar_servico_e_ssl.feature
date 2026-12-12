# language: pt
@servicos
Funcionalidade: Cadastro de Serviços

  Cenário: CADASTRO-CT24 - Editar um serviço e persistir a opção Usar SSL
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando cadastro um serviço com dados sintéticos
    E altero a descrição, os intervalos e a opção Usar SSL do serviço
    Então o serviço reaberto deve mostrar os dados da edição
