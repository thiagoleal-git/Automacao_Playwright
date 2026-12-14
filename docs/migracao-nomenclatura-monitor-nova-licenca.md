# Padronização de nomenclatura — GCONFIG / Monitor de Contratos

## Nome confirmado no fluxo gravado

- **Menu/tela:** **Monitor de Contratos**.
- **Ação disponível nessa tela:** botão **Nova licença**.
- **Formulário:** possui a seção Licença, além de Contrato, Cadastro, Plugins e Everest 4.
- **Não há menu separado chamado Licenças** confirmado na gravação Playwright.

A antiga organização de testes criou um grupo separado chamado `LICENCA-CT`, o que fazia parecer um segundo módulo. O padrão agora é único: **`MONITOR-CT`** e, quando pertinente, **Nova licença** no título do cenário.

## [VALIDAÇÃO] Equivalência e rastreabilidade dos CTs

| Código anterior (logs antigos) | Novo código | Tela e ação |
| --- | --- | --- |
| `LICENCA-CT01` | `MONITOR-CT12` | Monitor de Contratos → Nova licença |
| `LICENCA-CT02` | `MONITOR-CT13` | Monitor de Contratos → Nova licença |
| `LICENCA-CT03` | `MONITOR-CT14` | Monitor de Contratos → Nova licença |
| `LICENCA-CT04` | `MONITOR-CT15` | Monitor de Contratos → Nova licença |
| `LICENCA-CT05` | `MONITOR-CT16` | Monitor de Contratos → Nova licença |
| `LICENCA-CT06` | `MONITOR-CT17` | Monitor de Contratos → Nova licença |
| `LICENCA-CT07` | `MONITOR-CT18` | Monitor de Contratos → Nova licença |
| `LICENCA-CT08` | `MONITOR-CT19` | Monitor de Contratos → Nova licença |
| `LICENCA-CT09` | `MONITOR-CT20` | Monitor de Contratos → Nova licença |
| `LICENCA-CT10` | `MONITOR-CT21` | Monitor de Contratos → Nova licença |
| `LICENCA-CT11` | `MONITOR-CT22` | Monitor de Contratos → Nova licença |
| `LICENCA-CT12` | `MONITOR-CT23` | Monitor de Contratos → Nova licença |

Os 11 cenários históricos `MONITOR-CT01` a `MONITOR-CT11` permanecem com seus códigos. Todos os 23 cenários do Monitor de Contratos agora seguem uma sequência única `MONITOR-CT01` a `MONITOR-CT23`. O inventário total GCONF segue com **68** CTs.

## [DESCOBERTA] Estrutura das automações

- `Automacao/GCONF/Feature/MonitorContratos/`: testes de filtros e consultas do Monitor.
- `Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/`: ação Nova licença, sem menu próprio.
- `Automacao/GCONF/Steps/MonitorContratos/NovaLicenca/`: passos de automação dessa ação.
- Etiqueta BDD: `@nova-licenca` substitui `@licencas` nos cenários atuais.
- Reporter de evidências: identificador `GCONF-MonitorContratos-NovaLicenca-MONITOR-CTnn` nas novas rodadas; evidências históricas retêm o nome anterior e são localizadas pela tabela.

## [EVIDÊNCIAS ESPERADAS] Filtros de execução atualizados

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright" && npm run test:unit && npm run test:gconf -- --list
```

```cmd
npm run test:gconf:regressao -- --grep "MONITOR-CT" --headed
```

```cmd
npm run test:gconf:regressao -- --grep "@nova-licenca" --headed
```

O executor `npm run test:gconf:monitor:visual` continua executando os **8 CTs de preenchimento** antes dos **15 anteriores**, em duas fases. As regras, flags de autorização e tratamento de `skipped` permanecem inalterados. **Nenhuma aprovação funcional decorre apenas dessa renomeação.**

## Ampliação de cobertura após a renomeação

Foram adicionados `MONITOR-CT24`, `MONITOR-CT25` e `MONITOR-CT26` com nomenclatura já alinhada à tela **Monitor de Contratos → Nova licença**. Total atualizado: **26 CTs do Monitor de Contratos** e **71 CTs GCONF**. Os códigos históricos `MONITOR-CT01`–`CT23` não foram alterados.
