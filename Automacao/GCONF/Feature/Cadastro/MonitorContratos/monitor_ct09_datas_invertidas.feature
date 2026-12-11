# language: pt
@monitor @negativo @exploratorio
Funcionalidade: Cadastro - MonitorContratos - Validar intervalo de datas invertido

  Cenário: MONITOR-CT09 - Validar intervalo de datas invertido
    Dado que acesso o Monitor de Contratos no GCONF
    Quando informo intervalo de datas invertido
    Então o intervalo inválido deve ser sinalizado ou não resultar em registros
