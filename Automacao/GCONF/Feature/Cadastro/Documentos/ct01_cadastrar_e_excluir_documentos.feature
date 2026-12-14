# language: pt
@positivo @cadastro-positivo 
Funcionalidade: Cadastro de Documentos

  Cenário: CADASTRO-CT01 - Cadastrar três documentos e excluir os dois primeiros
    Dado que estou logado no GCONF e abro o cadastro de documentos
    Quando cadastro três documentos seguidos com nomes e preços dinâmicos
    E excluo os dois primeiros documentos criados nesta execução
    Então somente o terceiro documento criado deve permanecer na listagem
