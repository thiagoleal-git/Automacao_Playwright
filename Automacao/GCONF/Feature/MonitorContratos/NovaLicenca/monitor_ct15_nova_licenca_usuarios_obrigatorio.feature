# language: pt
@negativo @validacao-negativa
@nova-licenca @escrita
Funcionalidade: Monitor de Contratos - Nova licença - Validar número de usuários obrigatório

  Cenário: MONITOR-CT15 - Nova licença - Validar número de usuários obrigatório
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E tento salvar uma licença sem número de usuários
    Então o número de usuários obrigatório deve ser sinalizado
