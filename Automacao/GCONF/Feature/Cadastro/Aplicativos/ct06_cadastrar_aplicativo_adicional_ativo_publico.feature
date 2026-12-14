# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT06 - Cadastrar Aplicativo Adicional com situação Ativo e publicação Público
    Quando cadastro um aplicativo de tipo "Aplicativo Adicional", situação "Ativo" e publicação "Público" no perfil "licença"
    Então o aplicativo deve manter os dados gerais e os preços informados
