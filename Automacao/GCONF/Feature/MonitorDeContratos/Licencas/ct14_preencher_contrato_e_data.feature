# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT14 - Preencher número, série e data no rascunho de licença
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando preencho número e série de contrato e uma data no rascunho de licença
    Então o rascunho de licença deve manter os dados de contrato e a data informados
