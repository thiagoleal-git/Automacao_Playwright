# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT10 - Impedir a gravação de licença com dados obrigatórios em branco
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando tento salvar a licença sem preencher os campos obrigatórios
    Então o cadastro de licença deve bloquear o salvamento do rascunho incompleto
