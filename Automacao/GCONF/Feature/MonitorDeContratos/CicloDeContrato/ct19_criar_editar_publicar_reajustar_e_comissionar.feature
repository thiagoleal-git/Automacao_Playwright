# language: pt
@monitor-contratos @ciclo-contrato
Funcionalidade: Ciclo completo de contrato no GCONF

  Cenário: MONITOR-CONTRATOS-CT19 - Criar, editar, publicar, reajustar e comissionar uma licença
    Dado que o ciclo de contrato está habilitado com dados de homologação
    E que acesso o Monitor de Contratos para executar o ciclo completo
    Quando crio uma licença para o novo contrato de teste
    Então encontro a licença pendente pelo identificador criado
    Quando altero a quantidade de usuários da mesma licença
    E reajusto e publico a licença na ordem permitida pela situação do contrato
    E cadastro a comissão percentual para o mesmo contrato ativo
    Então o Monitor de Contratos continua mostrando a licença ativa criada no cenário
