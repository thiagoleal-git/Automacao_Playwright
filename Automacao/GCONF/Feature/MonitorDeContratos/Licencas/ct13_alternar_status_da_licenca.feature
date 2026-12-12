# language: pt
@monitor-contratos @licencas
Funcionalidade: Licenças no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT13 - Alternar o status da licença no rascunho
    Dado que estou no formulário de nova licença do Monitor de Contratos
    Quando alterno o status da nova licença de "Homologado" para "Em Implantação" e volto para "Homologado"
    Então o rascunho deve mostrar "Homologado" como status da licença
