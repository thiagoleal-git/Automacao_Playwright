# language: pt
@positivo @cadastro-positivo
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Cenário: CADASTRO-CT10 - Salvar os textos de apresentação da EVEREST Store
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "store"
    E salvo os textos de apresentação na EVEREST Store
    Então os textos da EVEREST Store devem permanecer após reabrir o aplicativo
