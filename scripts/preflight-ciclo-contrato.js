// [DESCOBERTA] Confere localmente a massa do ciclo sem abrir navegador nem gravar contrato.
// [VALIDAÇÃO] Exige rótulos e origem reais, sem divulgar CNPJ ou credenciais.
// [EVIDÊNCIAS ESPERADAS] "PRÉ-VALIDAÇÃO APROVADA" ou lista de campos faltantes.
'use strict';
const { carregarMassaDoCiclo } = require('../Automacao/GCONF/Recursos/CicloDeContrato/massa');

try {
    const m = carregarMassaDoCiclo();
    console.log('[CT32] PRÉ-VALIDAÇÃO APROVADA: origem, massa, regime, datas e identidade dinâmica configurados.');
    console.log('[CT32] Licença: ' + m.licenca.tipo + ', classificação '
        + m.licenca.classificacao + ', regime ' + m.licenca.regime + '.');
    console.log('[CT32] Reajuste: situação ' + m.reajuste.situacao + '.');
    console.log('[CT32] Comissão: tipo ' + m.comissao.tipo + ' com contrato dinâmico.');
    console.log('[CT32] Não foi feita qualquer gravação. A execução no navegador ainda é necessária.');
} catch (erro) {
    console.error('[CT32] PRÉ-VALIDAÇÃO REPROVADA: ' + erro.message);
    console.error('[CT32] Nenhuma escrita foi executada. Ajuste a massa local somente com dados confirmados.');
    process.exitCode = 1;
}
