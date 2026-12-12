# language: pt
@monitor-contratos @consulta-contratos
Funcionalidade: Consulta no Monitor de Contratos

  Cenário: MONITOR-CONTRATOS-CT01 - Consultar sem restrições de empresa, licença ou situação
    Dado que acesso as consultas do Monitor de Contratos no GCONF
    Quando busco os contratos sem restrições
    Então o monitor apresenta o resultado da consulta sem restrições
