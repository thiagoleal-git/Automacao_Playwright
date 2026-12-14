# language: pt
@positivo @consulta-positiva
@nova-licenca @consulta
Funcionalidade: Monitor de Contratos - Nova licença - Fechar busca de empresas sem inclusão

  Cenário: MONITOR-CT14 - Nova licença - Fechar busca de empresas sem inclusão
    Dado que acesso o Monitor de Contratos para abrir Nova licença
    Quando abro o formulário Nova licença
    E abro a pesquisa de empresa para incluir na licença
    E fecho a pesquisa de empresas sem selecionar registros
    Então o cadastro de licença deve continuar aberto
