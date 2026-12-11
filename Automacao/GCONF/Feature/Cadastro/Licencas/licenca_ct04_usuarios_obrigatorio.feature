# language: pt
@licencas @negativo @exploratorio @escrita
Funcionalidade: Cadastro - Licencas - Validar número de usuários obrigatório

  Cenário: LICENCA-CT04 - Validar número de usuários obrigatório
    Dado que acesso o cadastro de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E tento salvar uma licença sem número de usuários
    Então o número de usuários obrigatório deve ser sinalizado
