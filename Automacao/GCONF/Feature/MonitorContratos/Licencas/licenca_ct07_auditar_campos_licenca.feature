# language: pt
@licencas @preenchimento-prioritario @auditoria @sem-escrita @p0
Funcionalidade: Inventário dos campos do formulário Nova Licença

  Cenário: LICENCA-CT07 - Identificar campos gerais antes do preenchimento
    Dado que acesso a gestão de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E inventario os campos disponíveis do formulário Nova Licença
    Então os oito campos gerais identificados na automação devem constar no inventário
