# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT11 - Voltar da confirmação de descarte e salvar a edição
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "retorno"
    E altero a descrição e volto da confirmação de descarte
    Então o aplicativo deve manter os dados gerais e os preços informados
