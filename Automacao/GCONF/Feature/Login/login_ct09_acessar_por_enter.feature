# language: pt
@positivo @consulta-positiva

@login @teclado @p0
Funcionalidade: Login no GCONF com navegação por teclado

  Cenário: LOGIN-CT09 - Autenticar com Enter usando credenciais válidas
    Quando entro no GCONF pelo teclado com credenciais válidas
    Então o menu Cadastros deve estar disponível
