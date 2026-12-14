# language: pt
@negativo @validacao-negativa

@login @seguranca @p0
Funcionalidade: Proteção de páginas autenticadas

  Cenário: LOGIN-CT11 - Bloquear acesso direto sem sessão
    Quando abro uma página interna em um navegador sem sessão autenticada
    Então o acesso sem sessão não deve revelar a área protegida
