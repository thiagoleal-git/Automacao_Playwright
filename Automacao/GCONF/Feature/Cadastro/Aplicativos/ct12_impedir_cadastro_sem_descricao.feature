# language: pt
@negativo @validacao-negativa
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT12 - Impedir cadastro sem descrição
    Quando tento cadastrar um aplicativo sem preencher "descrição"
    Então o formulário deve indicar que "descrição" é obrigatória
