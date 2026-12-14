# language: pt
@licencas @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Nova Licença - preenchimento das datas e da configuração de faturamento

  Cenário: LICENCA-CT10 - Preencher datas e dia de faturamento sem salvar
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E preencho os três componentes de data registrados no Playwright com datas válidas
    E seleciono o dia de faturamento "7" no formulário Nova Licença
    E marco a opção Prime no formulário Nova Licença
    Então as três datas informadas devem permanecer no formulário
    E a configuração de faturamento deve permanecer preenchida
    E nenhuma ação de salvamento da licença deve ter sido executada
