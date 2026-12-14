# language: pt
@negativo @validacao-negativa

@login
Funcionalidade: Validação negativa de login no GCONF

  Cenário: LOGIN-CT06 - Tratar usuário excessivamente longo
    Quando tento autenticar com nome de usuário excessivamente longo
    Então devo permanecer na tela de login
