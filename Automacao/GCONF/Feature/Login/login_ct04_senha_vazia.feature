# language: pt
@negativo @validacao-negativa

@login
Funcionalidade: Validação negativa de login no GCONF

  Cenário: LOGIN-CT04 - Bloquear autenticação com senha vazia
    Quando tento autenticar com usuário aleatório e senha vazia
    Então devo permanecer na tela de login
