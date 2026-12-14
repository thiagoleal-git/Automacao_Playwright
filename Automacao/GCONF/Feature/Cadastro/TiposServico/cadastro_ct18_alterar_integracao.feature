# language: pt
@positivo @cadastro-positivo
@tipos-servico @escrita
Funcionalidade: Cadastro - TiposServico - Editar flags e salvar tipo de serviço

  Cenário: CADASTRO-CT18 - Editar flags e salvar tipo de serviço
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preparo um novo tipo de serviço com dados aleatórios válidos
    E defino as opções de integração "marcada" e "marcada"
    E salvo o tipo de serviço
    E reabro o tipo de serviço gerado nesta execução
    E altero as opções de integração para "desmarcada" e "marcada"
    E altero o tipo de serviço e salvo
    E reabro o tipo de serviço gerado nesta execução
    Então os dados do tipo de serviço devem permanecer gravados
