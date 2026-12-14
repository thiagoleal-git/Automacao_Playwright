# language: pt
@negativo @validacao-negativa
@nova-licenca @leitura @consulta
Funcionalidade: Monitor de Contratos - Nova licença - Pesquisar empresa inexistente na nova licença

  Cenário: MONITOR-CT12 - Nova licença - Pesquisar empresa inexistente na nova licença
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E abro a pesquisa de empresa para incluir na licença
    E pesquiso empresa com texto inexistente
    Então a pesquisa de empresas deve informar ausência de registros
