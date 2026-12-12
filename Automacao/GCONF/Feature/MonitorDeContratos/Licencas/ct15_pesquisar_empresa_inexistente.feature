# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT15 - Pesquisar uma empresa inexistente para a licença
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando abro a inclusão de empresa e pesquiso por um nome sintético
    Então a busca de empresa da licença deve ficar sem resultados
