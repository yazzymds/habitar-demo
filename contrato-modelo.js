// Modelo do contrato de locação residencial (texto enviado pela imobiliária em 11/12/2026).
// Usado pelo servidor e pela demonstração. Para mudar o texto do contrato, mude só este arquivo.
(function (raiz, fabrica) {
    if (typeof module === 'object' && module.exports) module.exports = fabrica();
    else raiz.ContratoModelo = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const iso = (d) => String(d instanceof Date ? d.toISOString() : d || '').slice(0, 10);
    const dataBR = (d) => iso(d) ? iso(d).split('-').reverse().join('/') : '____/____/______';
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const vazio = '______________';
    const ou = (v, branco = vazio) => (v !== null && v !== undefined && String(v).trim()) ? esc(String(v).trim()) : branco;
    const numero = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // ---------- números por extenso ----------
    const UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze',
        'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
    const DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
    const CEM = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
    function ate999(n) {
        if (n < 20) return UN[n];
        if (n < 100) return DEZ[Math.floor(n / 10)] + (n % 10 ? ' e ' + UN[n % 10] : '');
        if (n === 100) return 'cem';
        return CEM[Math.floor(n / 100)] + (n % 100 ? ' e ' + ate999(n % 100) : '');
    }
    function inteiroExtenso(n) {
        if (n === 0) return 'zero';
        const partes = [];
        let resto = n;
        const mi = Math.floor(resto / 1e6); if (mi) { partes.push(ate999(mi) + (mi === 1 ? ' milhão' : ' milhões')); resto %= 1e6; }
        const mil = Math.floor(resto / 1e3); if (mil) { partes.push(mil === 1 ? 'mil' : ate999(mil) + ' mil'); resto %= 1e3; }
        if (resto) partes.push((partes.length && (resto < 100 || resto % 100 === 0) ? 'e ' : '') + ate999(resto));
        return partes.join(' ');
    }
    function reaisExtenso(valor) {
        const total = Math.round(Number(valor || 0) * 100);
        const reais = Math.floor(total / 100), cent = total % 100;
        const txt = [];
        if (reais) txt.push(inteiroExtenso(reais) + (reais % 1e6 === 0 ? ' de' : '') + (reais === 1 ? ' real' : ' reais'));
        if (cent) txt.push(inteiroExtenso(cent) + (cent === 1 ? ' centavo' : ' centavos'));
        return txt.join(' e ') || 'zero reais';
    }
    const dinheiro = (v) => (Number(v) > 0) ? `R$ ${numero(v)} (${reaisExtenso(v)})` : `R$ ${vazio} (${vazio})`;
    const qtdExtenso = (n) => (Number(n) > 0) ? `${Number(n)} (${inteiroExtenso(Number(n))})` : '____';

    const INDICES = { 'IGP-M': 'IGP-M/FGV', 'IPCA': 'IPCA/IBGE', 'INPC': 'INPC/IBGE', 'IGP-DI': 'IGP-DI/FGV' };

    function qualificacao(p) {
        return `<strong>${ou(p.nome).toUpperCase()}</strong>, ${ou(p.nacionalidade)}, ${ou(p.estado_civil)}, ${ou(p.profissao)},
portador(a) do RG nº ${ou(p.rg)} e inscrito(a) no CPF sob o nº ${ou(p.cpf)}, telefone/WhatsApp ${ou(p.telefone)},
e-mail ${ou(p.email)}, residente e domiciliado(a) em ${ou(p.endereco)}`;
    }
    function pessoa(c, papel) {
        const k = (campo) => c[`${papel}_${campo}`];
        return { nome: k('nome'), cpf: k('cpf'), telefone: k('telefone'), email: k('email'), nacionalidade: k('nacionalidade'),
            estado_civil: k('estado_civil'), profissao: k('profissao'), rg: k('rg'), endereco: k('endereco') };
    }

    const Modelos = (typeof module === 'object' && module.exports) ? require('./modelos') : self.Modelos;
    const nada = (v) => v === null || v === undefined || !String(v).trim();
    const txt = (v) => nada(v) ? null : esc(String(v).trim());   // null = sai em branco (____) no contrato

    // Valores de cada {{campo}} do contrato. c = contrato completo; corretora = { nome, qualificacao, rg, cpf, endereco }
    function valoresContrato(c, corretora = {}) {
        const meses = Math.round((new Date(iso(c.data_fim)) - new Date(iso(c.data_inicio))) / (1000 * 60 * 60 * 24 * 30.44));
        const direto = c.recebimento === 'Locador';
        const cidade = `${c.imovel_cidade || 'Manaus'}/${c.imovel_uf || 'AM'}`;
        const corNome = ou(corretora.nome).toUpperCase();
        const caucaoMeses = Number(c.caucao_valor) > 0 && Number(c.valor_aluguel) > 0 ? Math.round(Number(c.caucao_valor) / Number(c.valor_aluguel)) : 0;
        const hoje = new Date(Date.now() - 4 * 60 * 60 * 1000); // horário de Manaus
        const multa = Number(c.multa_rescisao_meses);
        return {
            numero_contrato: esc(c.id_contrato),
            locador_qualificacao: qualificacao(pessoa(c, 'locador')),
            locatario_qualificacao: qualificacao(pessoa(c, 'locatario')),
            locador_nome: txt(c.locador_nome), locador_cpf: txt(c.locador_cpf),
            locatario_nome: txt(c.locatario_nome), locatario_cpf: txt(c.locatario_cpf),
            corretora_qualificacao: `<strong>${corNome}</strong>, ${ou(corretora.qualificacao, 'corretora responsável')}, portadora do RG nº ${ou(corretora.rg)} e o CPF nº ${ou(corretora.cpf)}`,
            corretora_nome: nada(corretora.nome) ? null : esc(String(corretora.nome).toUpperCase()),
            corretora_cpf: txt(corretora.cpf), corretora_endereco: txt(corretora.endereco),
            imovel_endereco: `${ou(c.imovel_endereco)}, ${esc(cidade)}${c.imovel_cep ? ', CEP ' + esc(c.imovel_cep) : ''}`,
            matricula_energia: txt(c.matricula_energia), matricula_agua: txt(c.matricula_agua), inscricao_iptu: txt(c.inscricao_iptu),
            prazo_meses: qtdExtenso(meses), data_inicio: dataBR(c.data_inicio), data_fim: dataBR(c.data_fim),
            aluguel: dinheiro(c.valor_aluguel), dia_vencimento: txt(c.dia_vencimento),
            forma_pagamento: direto
                ? `transferência bancária / Pix para a conta de titularidade do(a) LOCADOR(A): ${ou(c.locador_dados_bancarios)}`
                : 'boleto bancário ou Pix enviado mensalmente pela CORRETORA, que repassa o valor ao(à) LOCADOR(A)',
            indice_reajuste: esc(INDICES[c.indice_reajuste] || c.indice_reajuste || 'IGP-M/FGV'),
            caucao: dinheiro(c.caucao_valor),
            caucao_meses: caucaoMeses ? `${qtdExtenso(caucaoMeses)} ${caucaoMeses === 1 ? 'mês' : 'meses'}` : null,
            prazo_caucao_dias: Number(c.prazo_caucao_dias) > 0 ? qtdExtenso(c.prazo_caucao_dias) : null,
            multa_rescisao: multa > 0 ? `${qtdExtenso(multa)} ${multa === 1 ? 'mês' : 'meses'}` : null,
            cidade: esc(cidade),
            data_assinatura: `${hoje.getUTCDate()} de ${MESES[hoje.getUTCMonth()]} de ${hoje.getUTCFullYear()}`,
            observacoes: nada(c.observacoes) ? '' : `<strong>DISPOSIÇÕES ESPECIAIS:</strong> ${esc(c.observacoes)}`
        };
    }

    // Página do contrato pronta para imprimir. modelo = texto salvo em "Modelos" (se vazio, usa o padrão)
    function htmlContrato(c, corretora = {}, modelo) {
        const corpo = Modelos.preencher(modelo || Modelos.PADRAO.contrato.conteudo, valoresContrato(c, corretora), vazio);
        return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Contrato de Locação nº ${esc(c.id_contrato)} - ${esc(c.locatario_nome || '')}</title>
<style>${CSS_CONTRATO}
  .barra { position: sticky; top: 0; z-index: 5; background: #fff7d6; padding: 10px 14px; font-size: 13px; text-align: left;
           display: flex; justify-content: space-between; align-items: center; gap: 10px; border-radius: 8px; margin-bottom: 16px; }
  .barra button { background: #1b4332; color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-size: 14px; cursor: pointer; white-space: nowrap; }
  @media print { .barra, #faixaDemo { display: none !important; } body { margin: 0; padding: 0; max-width: none; } }
</style></head><body>
<div class="barra"><span>Confira os dados antes de assinar. Os espaços em branco (____) são dados que faltam no cadastro e podem ser
completados à mão. No botão, escolha <b>"Salvar como PDF"</b> para baixar ou mande direto para a impressora.</span>
<button onclick="window.print()">Baixar PDF / Imprimir</button></div>
<div class="contrato">${corpo}</div>
</body></html>`;
    }

    // Mesmo visual no editor de modelos e no contrato impresso
    const CSS_CONTRATO = `
  @page { size: A4; margin: 2cm 2cm 2cm 2.5cm; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 12pt; max-width: 800px; margin: 30px auto; line-height: 1.5; color: #111; padding: 0 20px; }
  .contrato { text-align: justify; }
  .contrato h1, .contrato h2, .contrato h3 { font-weight: bold; }
  .contrato h1 { text-align: center; font-size: 14pt; margin: 10px 0 24px; }
  .contrato h2 { font-size: 12pt; margin: 20px 0 6px; page-break-after: avoid; }
  .contrato h3 { font-size: 12pt; margin: 14px 0 6px; }
  .contrato p { margin: 0 0 10px; } .contrato ul, .contrato ol { margin: 0 0 10px; }`;

    return { htmlContrato, valoresContrato, CSS_CONTRATO, reaisExtenso, inteiroExtenso };
});
