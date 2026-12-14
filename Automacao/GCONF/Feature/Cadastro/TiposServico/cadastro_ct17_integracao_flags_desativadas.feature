# language: pt
@positivo @cadastro-positivo
@tipos-servico @escrita
Funcionalidade: Cadastro - TiposServico - Cadastrar tipo com integração desativada

  Cenário: CADASTRO-CT17 - Cadastrar tipo com integração desativada
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preparo um novo tipo de serviço com dados aleatórios válidos
    E defino as opções de integração "desmarcada" e "desmarcada"
    E salvo o tipo de serviço
    E reabro o tipo de serviço gerado nesta execução
    Então os dados do tipo de serviço devem permanecer gravados
