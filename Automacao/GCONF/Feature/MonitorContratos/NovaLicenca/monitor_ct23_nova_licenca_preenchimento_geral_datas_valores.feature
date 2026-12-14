# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - preenchimento integrado de campos gerais, datas, faturamento e valores

  Cenário: MONITOR-CT23 - Nova licença - Preencher campos gerais, datas, faturamento e valor sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E preencho todos os campos gerais mapeados da licença na variação "A"
    E preencho os três componentes de data registrados no Playwright com datas válidas
    E seleciono o dia de faturamento "7" no formulário Nova Licença
    E marco a opção Prime no formulário Nova Licença
    E identifico uma célula monetária editável dentro do formulário Nova Licença
    E preencho temporariamente o valor monetário "145,50000" sem confirmar a edição
    Então os dados gerais preenchidos devem permanecer no formulário
    E as três datas informadas devem permanecer no formulário
    E a configuração de faturamento deve permanecer preenchida
    E o editor monetário deve ter recebido o valor informado
    E a edição monetária deve ser cancelada sem salvar a licença
    E nenhuma ação de salvamento da licença deve ter sido executada
