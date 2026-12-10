// Modelo do contrato de locação (usado pelo servidor e pela demonstração).
// Para trocar o texto do contrato, mude só este arquivo.
(function (raiz, fabrica) {
    if (typeof module === 'object' && module.exports) module.exports = fabrica();
    else raiz.ContratoModelo = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const dataBR = (d) => d ? String(d instanceof Date ? d.toISOString() : d).slice(0, 10).split('-').reverse().join('/') : '---';
    const linha = '________________';
    const ou = (v) => (v && String(v).trim()) ? esc(v) : linha;

    function htmlContrato(c) {
        const meses = Math.round((new Date(c.data_fim) - new Date(c.data_inicio)) / (1000 * 60 * 60 * 24 * 30.44));
        const direto = c.recebimento === 'Locador';
        const clausulas = [
            ['DO IMÓVEL', `<p>O presente contrato tem por objeto o imóvel <strong>${esc(c.imovel_titulo)}</strong>, situado em
${esc(c.imovel_endereco)}, ${esc(c.imovel_cidade || 'Manaus')}/${esc(c.imovel_uf || 'AM')}${c.imovel_cep ? ', CEP ' + esc(c.imovel_cep) : ''}, com os seguintes registros:</p>
<table class="registros">
<tr><td>Matrícula de água</td><td>${ou(c.matricula_agua)}</td></tr>
<tr><td>Unidade consumidora de energia</td><td>${ou(c.matricula_energia)}</td></tr>
<tr><td>Inscrição imobiliária (IPTU)</td><td>${ou(c.inscricao_iptu)}</td></tr>
</table>`],
            ['DO PRAZO', `<p>A locação terá prazo de ${meses} meses, com início em ${dataBR(c.data_inicio)} e término em ${dataBR(c.data_fim)}.</p>`],
            ['DO ALUGUEL', `<p>O aluguel mensal é de <strong>${moeda(c.valor_aluguel)}</strong>, com vencimento todo <strong>dia ${esc(c.dia_vencimento)}</strong>
de cada mês, ${direto ? 'pago diretamente ao LOCADOR, na conta por ele indicada' : 'pago por boleto ou PIX enviado pela administradora'}.</p>`],
            ['DO REAJUSTE', `<p>O aluguel será reajustado a cada 12 meses pelo índice ${esc(c.indice_reajuste || 'IGP-M')}.</p>`],
            ['DOS ENCARGOS (ÁGUA, ENERGIA E IPTU)', `<p>Ficam por conta do LOCATÁRIO, durante toda a locação, as contas de água
(matrícula ${ou(c.matricula_agua)}), de energia elétrica (unidade consumidora ${ou(c.matricula_energia)}) e o IPTU
(inscrição ${ou(c.inscricao_iptu)}), devendo apresentar os comprovantes de pagamento sempre que solicitado.
Ao devolver o imóvel, o LOCATÁRIO deverá entregar as contas quitadas até a data da saída.</p>`],
            ['DA GARANTIA', `<p>Garantia locatícia: ${ou(c.garantia)}.</p>`],
            ['DA ADMINISTRAÇÃO', direto
                ? `<p>O locador contrata a habitar. para administrar a locação, pagando taxa de administração de ${Number(c.taxa_adm_percent)}% sobre cada aluguel recebido.</p>`
                : `<p>O locador autoriza a habitar. a receber os aluguéis, retendo taxa de administração de ${Number(c.taxa_adm_percent)}% e repassando o saldo.</p>`]
        ];
        if (c.observacoes) clausulas.push(['DISPOSIÇÕES ESPECIAIS', `<p>${esc(c.observacoes)}</p>`]);

        return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<title>Contrato de Locação nº ${esc(c.id_contrato)}</title>
<style>
  body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; line-height: 1.6; color: #222; padding: 0 20px; }
  h1 { text-align: center; font-size: 20px; } h2 { font-size: 15px; margin-top: 24px; }
  .registros { border-collapse: collapse; margin: 6px 0 0; font-size: 14px; }
  .registros td { border: 1px solid #bbb; padding: 4px 10px; } .registros td:first-child { background: #f4f4f4; }
  .assinaturas { display: grid; grid-template-columns: 1fr 1fr; gap: 60px 40px; margin-top: 70px; page-break-inside: avoid; }
  .assinaturas div { text-align: center; border-top: 1px solid #222; padding-top: 6px; font-size: 13px; }
  .barra { position: sticky; top: 0; background: #fff7d6; padding: 10px 14px; font-family: Arial, sans-serif; font-size: 13px;
           display: flex; justify-content: space-between; align-items: center; gap: 10px; border-radius: 8px; }
  .barra button { background: #1b4332; color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-size: 14px; cursor: pointer; }
  @media print { .barra, #faixaDemo { display: none !important; } body { margin: 0 auto; } }
</style></head><body>
<div class="barra"><span>Revise o contrato antes de assinar. No botão, escolha <b>"Salvar como PDF"</b> para baixar ou mande direto para a impressora.</span>
<button onclick="window.print()">Baixar PDF / Imprimir</button></div>
<h1>CONTRATO DE LOCAÇÃO RESIDENCIAL Nº ${esc(c.id_contrato)}</h1>
<p><strong>LOCADOR(A):</strong> ${ou(c.locador_nome)}, CPF/CNPJ ${ou(c.locador_cpf)}.</p>
<p><strong>LOCATÁRIO(A):</strong> ${ou(c.locatario_nome)}, CPF/CNPJ ${ou(c.locatario_cpf)}.</p>
<p><strong>ADMINISTRADORA:</strong> habitar. Gestão Imobiliária, Manaus/AM.</p>
${clausulas.map(([t, corpo], i) => `<h2>CLÁUSULA ${i + 1}ª — ${t}</h2>${corpo}`).join('\n')}
<p style="margin-top:30px">Manaus/AM, ${dataBR(c.data_inicio)}.</p>
<div class="assinaturas">
<div>${esc(c.locador_nome || 'Locador(a)')}<br>LOCADOR(A)</div>
<div>${esc(c.locatario_nome || 'Locatário(a)')}<br>LOCATÁRIO(A)</div>
<div>habitar. Gestão Imobiliária<br>ADMINISTRADORA</div>
<div>Testemunha 1<br>Nome / CPF</div>
<div>Testemunha 2<br>Nome / CPF</div>
</div>
</body></html>`;
    }
    return { htmlContrato };
});
