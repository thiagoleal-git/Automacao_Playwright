# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @preenchimento-total-primeiro @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - preenchimento integral dos campos editáveis

  Cenário: MONITOR-CT24 - Nova licença - Preencher os 13 campos habilitados sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E seleciono uma empresa disponível para o cadastro de Nova licença
    E preencho todos os campos gerais mapeados da licença na variação "A"
    E preencho classificação e dados de faturamento e ajusto Prime na variação "A"
    Então os dados gerais preenchidos devem permanecer no formulário
    E os treze controles habilitados da Nova licença devem permanecer preenchidos
    E nenhuma ação de salvamento da licença deve ter sido executada
