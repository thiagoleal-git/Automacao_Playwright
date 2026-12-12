# language: pt
@servicos
Funcionalidade: Cadastro de Serviços

  Cenário: CADASTRO-CT26 - Abandonar um serviço preenchido sem salvar o rascunho
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando preencho um serviço e alterno as opções Reiniciar e Usar SSL no rascunho
    E recarrego a tela sem salvar o serviço
    Então o nome gerado para o rascunho não aparece na grade de serviços
