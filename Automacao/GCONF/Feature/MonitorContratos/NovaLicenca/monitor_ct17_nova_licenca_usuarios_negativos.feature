# language: pt
@negativo @validacao-negativa
@nova-licenca @escrita
Funcionalidade: Monitor de Contratos - Nova licença - Rejeitar quantidade negativa de usuários

  Cenário: MONITOR-CT17 - Nova licença - Rejeitar quantidade negativa de usuários
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E tento salvar licença com quantidade negativa de usuários
    Então a quantidade negativa de usuários deve ser rejeitada
