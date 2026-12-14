# language: pt
@positivo @consulta-positiva 
Funcionalidade: Login no GCONF

  Cenário: LOGIN-CT01 - Acessar GCONF com credenciais válidas
    Quando entro no GCONF com credenciais válidas
    Então o menu Cadastros deve estar disponível
