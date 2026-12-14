# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT08 - Editar a descrição e os preços de um aplicativo
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "comercial"
    E altero a descrição e os preços do aplicativo
    Então o aplicativo deve manter os dados gerais e os preços informados
