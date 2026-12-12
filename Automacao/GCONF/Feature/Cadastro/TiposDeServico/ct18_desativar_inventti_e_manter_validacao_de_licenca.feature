# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT18 - Desativar Inventti e manter a validação de licença
    Quando cadastro um tipo de serviço com a integração Inventti configurada
    E desativo a integração Inventti mantendo a validação de licença
    Então o tipo de serviço reaberto deve manter desativada a integração Inventti e ativa a validação de licença
