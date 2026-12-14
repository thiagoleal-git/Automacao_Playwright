# language: pt
@negativo @validacao-negativa

@login
Funcionalidade: Validação negativa de login no GCONF

  Cenário: LOGIN-CT07 - Tratar caracteres especiais no usuário
    Quando tento autenticar com caracteres especiais no usuário
    Então devo permanecer na tela de login
