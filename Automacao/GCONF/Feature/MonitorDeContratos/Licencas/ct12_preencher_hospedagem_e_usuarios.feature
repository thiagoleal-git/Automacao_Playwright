# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT12 - Preencher hospedagem e quantidade de usuários da licença
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando seleciono a hospedagem "Data center ACOM" e preencho uma quantidade de usuários no rascunho de licença
    Então o rascunho de licença deve manter a hospedagem e a quantidade informadas
