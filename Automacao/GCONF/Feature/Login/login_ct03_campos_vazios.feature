# language: pt
@negativo @validacao-negativa

@login
Funcionalidade: Validação negativa de login no GCONF

  Cenário: LOGIN-CT03 - Bloquear autenticação sem usuário e sem senha
    Quando tento autenticar sem informar usuário e senha
    Então devo permanecer na tela de login
