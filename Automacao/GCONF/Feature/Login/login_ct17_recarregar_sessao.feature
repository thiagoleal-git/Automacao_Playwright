# language: pt
@positivo @consulta-positiva

@login @sessao @p1
Funcionalidade: Continuidade de sessão autenticada

  Cenário: LOGIN-CT17 - Preservar a sessão ao atualizar a página
    Quando atualizo a página depois de autenticar no GCONF
    Então a sessão deve continuar autenticada após atualizar
