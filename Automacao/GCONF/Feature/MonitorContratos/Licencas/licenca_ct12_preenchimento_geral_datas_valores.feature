# language: pt
@licencas @preenchimento-prioritario @preenchimento-amplo @sem-escrita @p0
Funcionalidade: Nova Licença - preenchimento integrado de campos gerais, datas, faturamento e valores

  Cenário: LICENCA-CT12 - Preencher campos gerais, datas, faturamento e valor sem salvar
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E preencho todos os campos gerais mapeados da licença na variação "A"
    E preencho os três componentes de data registrados no Playwright com datas válidas
    E seleciono o dia de faturamento "7" no formulário Nova Licença
    E marco a opção Prime no formulário Nova Licença
    Então os dados gerais preenchidos devem permanecer no formulário
    E as três datas informadas devem permanecer no formulário
    E a configuração de faturamento deve permanecer preenchida
    E nenhuma ação de salvamento da licença deve ter sido executada
