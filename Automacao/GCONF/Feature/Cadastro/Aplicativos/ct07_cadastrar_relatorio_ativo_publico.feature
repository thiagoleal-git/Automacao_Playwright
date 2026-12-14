# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT07 - Cadastrar Relatório com situação Ativo e publicação Público
    Quando cadastro um aplicativo de tipo "Relatório", situação "Ativo" e publicação "Público" no perfil "listagem"
    Então o aplicativo deve manter os dados gerais e os preços informados
