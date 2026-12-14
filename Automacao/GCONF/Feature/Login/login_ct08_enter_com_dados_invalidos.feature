# language: pt
@negativo @validacao-negativa

@login
Funcionalidade: Validação negativa de login no GCONF

  Cenário: LOGIN-CT08 - Bloquear autenticação inválida acionada por Enter
    Quando tento autenticar pelo Enter com credenciais inválidas
    Então devo permanecer na tela de login
