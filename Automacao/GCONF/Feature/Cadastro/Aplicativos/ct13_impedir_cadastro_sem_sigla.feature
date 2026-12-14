# language: pt
@negativo @validacao-negativa
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT13 - Impedir cadastro sem sigla
    Quando tento cadastrar um aplicativo sem preencher "sigla"
    Então o formulário deve indicar que "sigla" é obrigatória
