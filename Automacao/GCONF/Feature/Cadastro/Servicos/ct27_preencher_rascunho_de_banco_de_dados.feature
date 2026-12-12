# language: pt
@servicos
Funcionalidade: Rascunho de banco de dados de um serviço

  Cenário: CADASTRO-CT27 - Preencher a configuração inativa de um banco de dados no rascunho
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando cadastro um serviço com dados sintéticos
    E abro o rascunho de um banco de dados no serviço criado
    E preencho a configuração fictícia do banco de dados
    Então o formulário mostra a configuração informada com o banco desabilitado e sem cliente
