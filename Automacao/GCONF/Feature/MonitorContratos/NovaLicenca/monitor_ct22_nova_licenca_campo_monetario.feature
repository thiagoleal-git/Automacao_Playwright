# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - exercitar edição de valor monetário em grade sem confirmar a alteração

  Cenário: MONITOR-CT22 - Nova licença - Editar e descartar valor monetário reconhecido na Nova Licença
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E identifico uma célula monetária editável dentro do formulário Nova Licença
    E preencho temporariamente o valor monetário "145,50000" sem confirmar a edição
    Então o editor monetário deve ter recebido o valor informado
    E a edição monetária deve ser cancelada sem salvar a licença
