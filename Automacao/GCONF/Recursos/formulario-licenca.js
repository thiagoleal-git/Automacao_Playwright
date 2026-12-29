// Nova Licença é uma tela, não um diálogo ARIA. O diagnóstico de DOM confirmou
// os quatro IDs abaixo e a ação Salvar em um ancestral comum.
// Seleciona o ancestral mais próximo e não depende de classes CSS geradas.
function formularioLicenca(page) {
    return page.locator('#lic_cd_empresa').filter({ visible: true }).locator(
        'xpath=ancestor::*['
        + './/*[@id="lic_cd_cliente"] and '
        + './/*[@id="lic_at_tipo_licenca"] and '
        + './/*[@id="lic_nr_contrato"] and '
        + './/*[self::button or @role="button"][normalize-space(.)="Salvar"]'
        + '][1]'
    );
}

// O botão Fechar do formulário fica no cabeçalho de main, fora dos campos.
// Não clicar no Fechar da notificação de sucesso, que pode coexistir com ele.
function fecharFormularioLicenca(page) {
    return page.getByRole('main').getByRole('button', { name: 'Fechar', exact: true })
        .and(page.locator('button:not([role="alert"] *)')).filter({ visible: true });
}

module.exports = { formularioLicenca, fecharFormularioLicenca };
