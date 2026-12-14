# language: pt
@negativo @validacao-negativa
@tipos-servico
Funcionalidade: Cadastro - TiposServico - Impedir cadastro de tipo sem descrição

  Cenário: CADASTRO-CT20 - Impedir cadastro de tipo sem descrição
    Dado que acesso o cadastro de tipos de serviço no GCONF
    Quando inicio o cadastro de um tipo de serviço sem descrição
    E tento salvar o tipo de serviço sem descrição
    Então a descrição obrigatória deve ser sinalizada
