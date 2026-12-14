# Monitor de Contratos — preenchimento prioritário (GCONF)

## [DESCOBERTA] Escopo confirmado

Foi revisado o código dos passos do GCONF e os documentos de automação. Na base anterior à ampliação, havia 15 CTs no Monitor de Contratos: 9 de consultas/filtros e 6 de Licenças. Nesta branch existem 23 CTs no total.

O formulário **Nova Licença** já possui oito seletores identificados nos passos existentes:

| Controle real registrado no repositório | Tipo de preenchimento |
| --- | --- |
| `lic_nr_usuarios` | Quantidade de usuários (número dinâmico) |
| `lic_nr_contrato` | Número do contrato (número dinâmico) |
| `lic_cd_serie` | Série (número dinâmico) |
| `lic_at_tipo_licenca` | Tipo de licença (Locação) |
| `lic_at_tipo_hospedagem` | Hospedagem (Data center ACOM) |
| `lic_cd_cliente` | Cliente (opção encontrada no ambiente ou referência configurada) |
| `lic_at_status_licenca` | Situação (opção encontrada no ambiente ou referência configurada) |
| `lic_at_segmento` | Segmento (opção encontrada no ambiente ou referência configurada) |

**Importante:** os oito campos são os controles mapeados no projeto, **não há prova de que sejam todos os campos ou todas as abas do formulário real**. Existe uma pesquisa de associação de empresas, mas o controle seguro de inclusão e sua gravação ainda não estão comprovados. Não criar contratos, escolher CNPJs, editar plugins ou salvar licenças sem identificar todos os controles e regras.

## [VALIDAÇÃO] Novos casos com execução prioritária

| CT | Cenário | Salvar? |
| --- | --- | --- |
| MONITOR-CT18 | Inventariar os campos gerais visíveis e detectar campos novos/ausentes | Não |
| MONITOR-CT19 | Preencher os oito campos gerais mapeados, comparar números e confirmar opções acessíveis | Não |
| MONITOR-CT20 | Repetir preenchimento com outra faixa de dados e ordem variável rastreada | Não |
| MONITOR-CT10 | Inventariar os filtros acessíveis, selecionar situação Ativo e consultar a grade | Não |

Os dois testes de preenchimento usam ordem de campos reproduzível por `GCONF_SEMENTE_ORDEM`. Se o usuário não fornecer um cliente/status/segmento exato, a automação seleciona uma **opção habilitada realmente exibida pela interface**, somente no formulário temporário e **sem salvar**. Não registra dados contratuais nem nome do cliente em logs.

O inventário coleta IDs, tipos e estado dos controles; anexado ao relatório HTML como `inventario-campos-nova-licenca.json` ou `inventario-filtros-monitor.json`. Campos não mapeados ficam visíveis em `GCONF_CAMPOS_A_MAPEAR`: não são tratados como validados.

## [VALIDAÇÃO] Ordem garantida

O executor `scripts/monitor-visual-prioritario.js` invoca **duas rodadas Playwright sequenciais**, mesmo que a primeira tenha falhas:

1. **Primeiro** os 8 novos CTs com `@preenchimento-prioritario`, `--headed`, 1 worker.
2. **Depois** os 15 CTs anteriores, excluindo `@preenchimento-prioritario`, também `--headed` e 1 worker.

O `slowMo` padrão do executor é **3000 ms** por operação Playwright, respeitando `GCONF_SLOW_MO` se já definida. Trace em falha ativado, vídeo desabilitado, salvo ajuste local. **23 CTs selecionados não significa 23 CTs executados ou aprovados**: os controles de `skipped` existentes são preservados.

### Comando em uma linha (CMD Windows)

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright" && git fetch origin && git switch qa/monitor-preenchimento-prioritario && git pull --ff-only origin qa/monitor-preenchimento-prioritario && set "GCONF_SLOW_MO=3000" && set "GCONF_CAPTURAR_TRACE=SIM" && set "GCONF_GRAVAR_VIDEO=NAO" && npm run test:unit && npm run test:gconf:monitor:visual
```

Para acelerar ou desacelerar entre 0 e 5000 ms, ajuste `GCONF_SLOW_MO` sem modificar o script. O navegador **não deve ser executado em background/minimizado**, porque a finalidade é acompanhar visualmente.

## [EVIDÊNCIAS ESPERADAS]

- `test-results/resumo-monitor-preenchimento.md`: status individual dos 4 CTs novos.
- `test-results/resumo-monitor-demais.md`: status individual dos 15 CTs anteriores, incluindo motivos de `skipped`.
- `test-results/html-monitor-preenchimento/` e `test-results/html-monitor-demais/`: relatórios HTML individuais.
- `test-results/monitor-preenchimento/` e `test-results/monitor-demais/`: screenshots e traces de cada fase (quando aplicáveis).
- Na tela: operações visíveis, um navegador por vez, saída de cada CT em console.

**Sem execução real na homologação neste commit:** a análise é estática e o código precisa ser validado no ambiente GCONF. Não afirmar que todos os campos ou as abas estão cobertos até ler o inventário gerado na execução.

## [ATUALIZAÇÃO] Novos campos identificados na gravação original

Quatro CTs adicionais (`MONITOR-CT21`, `MONITOR-CT22`, `MONITOR-CT23`, `MONITOR-CT11`) ampliam a primeira fase de 4 para 8 casos. A primeira fase contempla agora datas, faturamento, checkbox Prime e preenchimento de filtros do Monitor. O teste monetário exige um cabeçalho financeiro identificável dentro da Nova Licença; se não houver, produz falha diagnóstica, sem editar coluna incerta.

Total atual: **23 CTs selecionados (8 prioritários + 15 anteriores)**. A gravação não prova que todos os campos, abas e regras contratuais foram mapeados; veja [matriz completa de observações e lacunas](matriz-codegen-preenchimento-gconf.md).


### Padronização de nomes do fluxo

Os cenários da ação **Nova licença** da tela **Monitor de Contratos** usam agora IDs `MONITOR-CT12` a `MONITOR-CT23`, na pasta `MonitorContratos/NovaLicenca`. Esta alteração não modifica a validação funcional; veja [mapeamento de IDs antigos](migracao-nomenclatura-monitor-nova-licenca.md).

## Revisão do inventário e ordem de execução

Com os dados reais do inventário, foram adicionados **MONITOR-CT24–CT26**, elevando o total a **26 CTs do Monitor de Contratos** (11 prioritários e 15 anteriores). O executor possui **3 fases**: CT24/CT25 (preenchimento integral dos 13 controles habilitados) primeiro; os outros 9 prioritários, incluindo CT26 (campos bloqueados), depois; os 15 anteriores por último. Nenhum CT24–CT26 salva contratos.
