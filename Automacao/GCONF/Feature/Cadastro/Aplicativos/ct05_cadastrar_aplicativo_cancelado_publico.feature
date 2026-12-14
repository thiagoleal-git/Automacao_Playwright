# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT05 - Cadastrar Aplicativo com situação Cancelado e publicação Público
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Cancelado" e publicação "Público" no perfil "datacenter"
    Então o aplicativo deve manter os dados gerais e os preços informados
