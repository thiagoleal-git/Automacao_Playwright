# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT17 - Alternar segmentos e a opção Prime no rascunho de licença
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando alterno o segmento da nova licença entre "Food", "Serviços" e "Distribuição" e marco a opção Prime
    Então o rascunho deve mostrar "Distribuição" como segmento da licença com Prime marcado
