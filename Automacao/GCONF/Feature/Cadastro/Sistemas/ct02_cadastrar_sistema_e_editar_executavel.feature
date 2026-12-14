# language: pt
@positivo @cadastro-positivo 
Funcionalidade: Cadastro de Sistemas

  Cenário: CADASTRO-CT02 - Cadastrar um sistema e editar seu executável
    Dado que estou logado no GCONF e abro o cadastro de sistemas
    Quando cadastro um sistema com dados dinâmicos
    E adiciono um executável ao sistema cadastrado
    Então o executável deve manter os dados do cadastro ao ser reaberto
    Quando edito a descrição e as opções do executável
    Então o executável deve manter as alterações ao reabrir o sistema
