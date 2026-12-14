# language: pt
@licencas @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Nova Licença - exercitar edição de valor monetário em grade sem confirmar a alteração

  Cenário: LICENCA-CT11 - Editar e descartar valor monetário reconhecido na Nova Licença
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E identifico uma célula monetária editável dentro do formulário Nova Licença
    E preencho temporariamente o valor monetário "145,50000" sem confirmar a edição
    Então o editor monetário deve ter recebido o valor informado
    E a edição monetária deve ser cancelada sem salvar a licença
