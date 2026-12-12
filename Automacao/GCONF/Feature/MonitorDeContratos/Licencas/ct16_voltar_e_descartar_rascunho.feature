# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT16 - Voltar da confirmação e descartar o rascunho de licença
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando preencho a quantidade de usuários do rascunho de licença e tento fechá-lo
    E volto da confirmação de fechamento da licença
    Então a quantidade informada deve continuar no rascunho de licença
    Quando descarto o rascunho de licença
    Então a nova licença não deve manter a quantidade do rascunho descartado
