# language: pt
@tipos-de-servico
Funcionalidade: Cadastro de Tipos de Serviço no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de tipos de serviço

  Cenário: CADASTRO-CT17 - Cadastrar um tipo de serviço com a integração Inventti
    Quando cadastro um tipo de serviço com a integração Inventti configurada
    Então o tipo de serviço reaberto deve manter a configuração da integração
