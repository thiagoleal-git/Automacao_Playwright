# language: pt
@positivo @cadastro-positivo
@tipos-servico @escrita
Funcionalidade: Cadastro - TiposServico - Cadastrar tipo com duas flags de integração

  Cenário: CADASTRO-CT16 - Cadastrar tipo com duas flags de integração
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preparo um novo tipo de serviço com dados aleatórios válidos
    E defino as opções de integração "marcada" e "marcada"
    E salvo o tipo de serviço
    E reabro o tipo de serviço gerado nesta execução
    Então os dados do tipo de serviço devem permanecer gravados
