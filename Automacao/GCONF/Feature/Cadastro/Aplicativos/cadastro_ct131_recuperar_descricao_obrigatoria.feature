# language: pt
@negativo @validacao-negativa
@aplicativos @p0 @recuperacao @escrita
Funcionalidade: Recuperação de validações do cadastro de Aplicativos

  Cenário: CADASTRO-CT131 - Corrigir descrição obrigatória sem perder os demais campos
    Dado que estou logado no GCONF e abro o cadastro de aplicativos
    Quando tento salvar um aplicativo com "descrição" vazia, corrijo e concluo a inclusão
    Então o aplicativo deve manter os dados gerais e os preços informados
