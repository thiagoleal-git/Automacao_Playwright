# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT09 - Alterar as opções de catálogo, ADS e licença
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "opções"
    E altero as opções do aplicativo mantendo apenas Listar marcada
    Então o aplicativo deve manter os dados gerais e os preços informados
