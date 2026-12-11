# language: pt
@licencas @negativo @exploratorio @escrita
Funcionalidade: Cadastro - Licencas - Validar número de contrato obrigatório

  Cenário: LICENCA-CT05 - Validar número de contrato obrigatório
    Dado que acesso o cadastro de licenças pelo Monitor de Contratos
    Quando inicio uma nova licença de homologação
    E tento salvar uma licença sem número de contrato
    Então o número de contrato obrigatório deve ser sinalizado
