# language: pt
@servicos
Funcionalidade: Busca de Serviços

  Cenário: CADASTRO-CT25 - Aplicar e limpar a busca de um serviço pelo nome
    Dado que estou logado no GCONF e abro o cadastro de serviços
    Quando cadastro um serviço com dados sintéticos
    E busco o serviço pela descrição gerada
    Então encontro uma linha correspondente ao serviço
    Quando substituo a busca por uma descrição sem correspondência
    Então o serviço deixa de aparecer na grade
    Quando limpo a busca e busco de novo o nome do serviço
    Então encontro uma linha correspondente ao serviço
