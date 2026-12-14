# language: pt
@negativo @validacao-negativa

@login
Funcionalidade: Validação negativa de login no GCONF

  Cenário: LOGIN-CT05 - Tratar usuário preenchido somente com espaços
    Quando tento autenticar com espaços em branco no usuário
    Então devo permanecer na tela de login
