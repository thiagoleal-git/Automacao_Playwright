# language: pt
@negativo @exploratorio
@aplicativos @p1 @cancelamento @escrita
Funcionalidade: Descartar alterações em Aplicativos

  Cenário: CADASTRO-CT133 - Descartar edição e preservar o aplicativo salvo
    Dado que estou logado no GCONF e abro o cadastro de aplicativos
    Quando descarto uma edição de aplicativo sem alterar o registro salvo
    Então o aplicativo deve manter os dados gerais e os preços informados
