# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - preenchimento das datas e da configuração de faturamento

  Cenário: MONITOR-CT21 - Nova licença - Preencher datas e dia de faturamento sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E preencho os três componentes de data registrados no Playwright com datas válidas
    E seleciono o dia de faturamento "7" no formulário Nova Licença
    E marco a opção Prime no formulário Nova Licença
    Então as três datas informadas devem permanecer no formulário
    E a configuração de faturamento deve permanecer preenchida
    E nenhuma ação de salvamento da licença deve ter sido executada
