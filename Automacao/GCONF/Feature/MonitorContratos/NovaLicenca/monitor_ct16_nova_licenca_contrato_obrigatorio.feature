# language: pt
@negativo @validacao-negativa
@nova-licenca @escrita
Funcionalidade: Monitor de Contratos - Nova licença - Validar número de contrato obrigatório

  Cenário: MONITOR-CT16 - Nova licença - Validar número de contrato obrigatório
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E tento salvar uma licença sem número de contrato
    Então o número de contrato obrigatório deve ser sinalizado
