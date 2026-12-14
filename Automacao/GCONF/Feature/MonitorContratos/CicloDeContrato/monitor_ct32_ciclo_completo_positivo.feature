# language: pt
@monitor @ciclo-contrato @positivo @cadastro-positivo @escrita @p0
Funcionalidade: Monitor de Contratos - Ciclo completo positivo com um único contrato

  Cenário: MONITOR-CT32 - Criar, consultar, editar, reajustar, publicar e comissionar o mesmo contrato
    Dado que o ciclo de contrato está habilitado com dados de homologação
    E que acesso o Monitor de Contratos para executar o ciclo completo
    Quando crio uma licença para o novo contrato de teste
    Então encontro a licença pendente pelo identificador criado
    Quando altero a quantidade de usuários da mesma licença
    E reajusto e publico a licença na ordem permitida pela situação do contrato
    E cadastro a comissão percentual para o mesmo contrato ativo
    Então o Monitor de Contratos continua mostrando a licença ativa criada no cenário
