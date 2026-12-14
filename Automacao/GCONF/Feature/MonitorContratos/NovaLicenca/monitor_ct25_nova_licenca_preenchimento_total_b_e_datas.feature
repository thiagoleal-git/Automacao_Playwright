# language: pt
@negativo @exploratorio
@nova-licenca @preenchimento-prioritario @preenchimento-total-primeiro @sem-escrita @p0
Funcionalidade: Monitor de Contratos - Nova licença - preenchimento integral e calendários

  Cenário: MONITOR-CT25 - Nova licença - Preencher os 13 campos e testar calendários sem salvar
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E seleciono uma empresa disponível para o cadastro de Nova licença
    E preencho todos os campos gerais mapeados da licença na variação "B"
    E preencho classificação e dados de faturamento e ajusto Prime na variação "B"
    E preencho os três componentes de data registrados no Playwright com datas válidas
    Então os dados gerais preenchidos devem permanecer no formulário
    E os treze controles habilitados da Nova licença devem permanecer preenchidos
    E as três datas informadas devem permanecer no formulário
    E nenhuma ação de salvamento da licença deve ter sido executada
