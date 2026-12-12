# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT21 - Buscar um tipo de serviço e verificar um termo sem resultados
    Quando cadastro um tipo de serviço com situação "Ativo"
    Então a busca na grade deve localizar o tipo de serviço pelo nome cadastrado
    E a busca por um termo ausente deve ocultar o tipo de serviço cadastrado
