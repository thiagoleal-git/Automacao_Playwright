# language: pt
@servicos
Funcionalidade: Cadastro de Serviços

  Cenário: CADASTRO-CT23 - Cadastrar um serviço e conferir os dados salvos
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando cadastro um serviço com dados sintéticos
    Então o serviço reaberto deve mostrar os dados do cadastro
