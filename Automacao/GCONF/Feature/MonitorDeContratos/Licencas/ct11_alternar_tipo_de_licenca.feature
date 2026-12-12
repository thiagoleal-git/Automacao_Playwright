# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT11 - Alternar tipos de licença no rascunho
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando alterno o tipo da nova licença entre "Demonstração", "Locação", "Venda" e "Serviços"
    Então o rascunho deve mostrar "Serviços" como tipo de licença
