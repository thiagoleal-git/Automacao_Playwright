# language: pt
@positivo @cadastro-positivo
@tipos-servico @escrita
Funcionalidade: Cadastro - TiposServico - Conferir dados persistidos do tipo de serviço

  Cenário: CADASTRO-CT15 - Conferir dados persistidos do tipo de serviço
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando preparo um novo tipo de serviço com dados aleatórios válidos
    E salvo o tipo de serviço
    E reabro o tipo de serviço gerado nesta execução
    Então os dados do tipo de serviço devem permanecer gravados
