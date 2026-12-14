# language: pt
@negativo @validacao-negativa 
Funcionalidade: Login no GCONF

  Cenário: LOGIN-CT02 - Rejeitar um usuário inválido
    Quando tento entrar no GCONF com um usuário inválido
    Então devo permanecer na tela de login
