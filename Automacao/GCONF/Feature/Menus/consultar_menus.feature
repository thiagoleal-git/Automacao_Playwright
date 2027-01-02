# language: pt
@menus @leitura
Funcionalidade: Consultar os demais módulos do GCONF

  Esquema do Cenário: MENUS-CT<caso> - Abrir <tela> e conferir a grade
    Dado que acesso o menu "<menu>" e a tela "<tela>" do GCONF
    Então a grade desse módulo deve expor "<coluna>" e "<outra>"

    Exemplos:
      | caso | menu             | tela                | coluna           | outra            |
      | 01   | Cadastros        | Grupos de Usuários  | Grupo de Usuários | Usuários         |
      | 02   | Cadastros        | Usuários            | Nome             | Usuário Everest  |
      | 03   | Configuração API | Token/Entidade      | Token/Entidade   | Nome Token       |
      | 04   | Configuração API | Usuários e Parceiros | Login            | Tipo do Usuário  |
      | 05   | Configurações    | Configurações       | Classificação    | Regra            |
      | 06   | Faturamento      | Faturamento         | Contrato         | V. Contrato      |
