// habitar. — VERSÃO DE DEMONSTRAÇÃO
// Simula o servidor dentro do navegador, com dados de exemplo.
// Nada sai do navegador; as alterações ficam salvas só neste navegador.
(function () {
    const CHAVE = 'habitar-demo-v1';

    // ---------- datas ----------
    const hojeD = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const hoje = () => iso(new Date());
    const somaDias = (n) => { const d = new Date(hojeD); d.setDate(d.getDate() + n); return iso(d); };
    const comp = (n) => { const d = new Date(hojeD.getFullYear(), hojeD.getMonth() + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
    const venc = (c, dia) => { const [a, m] = c.split('-').map(Number); const u = new Date(a, m, 0).getDate(); return `${c}-${pad(Math.min(dia, u))}`; };
    const diasAte = (d) => Math.round((new Date(d + 'T12:00:00') - new Date(hoje() + 'T12:00:00')) / 864e5);
    const diaHoje = hojeD.getDate();

    function cpf(semente) {
        const n = String(semente).padStart(9, '0').slice(0, 9).split('').map(Number);
        for (const t of [10, 11]) n.push((n.reduce((a, d, i) => a + d * (t - i), 0) * 10) % 11 % 10);
        const c = n.join('');
        return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}`;
    }

    // ---------- dados iniciais ----------
    function dadosIniciais() {
        const db = { seq: 100, locadores: [], imoveis: [], contratos: [], cobrancas: [], gastos: [] };
        const novoId = () => ++db.seq;
        const email = (nome) => nome.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '.') + '@exemplo.com';
        [['Roberto Andrade', 284715903, 'Itaú · Ag 0123 · CC 45678-9 · PIX 92991110001'],
         ['Fernanda Lima', 517320846, 'Nubank · PIX fernanda.lima@exemplo.com'],
         ['Marcos Tavares', 639104257, 'Banco do Brasil · Ag 3344 · CC 12345-6']]
            .forEach(([nome, s, banco]) => db.locadores.push({ id_locador: novoId(), tipo_pessoa: 'Locador', nome, cpf_cnpj: cpf(s), email: email(nome), telefone: '(92) 99' + String(s).slice(0, 3) + '-' + String(s).slice(3, 7), dados_bancarios: banco }));
        [['João Pereira', 102938475], ['Ana Beatriz Costa', 564738291], ['Pedro Henrique Alves', 918273645], ['Juliana Santos', 345612789],
         ['Lucas Oliveira', 781234560], ['Camila Rocha', 456789123], ['Rafael Monteiro', 234567891]]
            .forEach(([nome, s]) => db.locadores.push({ id_locador: novoId(), tipo_pessoa: 'Locatario', nome, cpf_cnpj: cpf(s), email: email(nome), telefone: '(92) 98' + String(s).slice(0, 3) + '-' + String(s).slice(3, 7), dados_bancarios: '' }));
        const L = (i) => db.locadores[i].id_locador, T = (i) => db.locadores[3 + i].id_locador;
        [['Apartamento Ponta Negra', 'Apartamento', 'Av. Coronel Teixeira, 1320, ap 802 - Ponta Negra', '69037-000', 0, 2800, 85, 3, 2],
         ['Casa Adrianópolis', 'Casa', 'Rua Salvador, 45 - Adrianópolis', '69057-040', 0, 3500, 180, 4, 3],
         ['Kitnet Centro', 'Kitnet', 'Rua 10 de Julho, 220, sala 4 - Centro', '69010-060', 1, 950, 28, 1, 1],
         ['Apartamento Vieiralves', 'Apartamento', 'Rua Pará, 500, ap 1201 - Nossa Sra. das Graças', '69053-575', 1, 2200, 70, 2, 2],
         ['Casa Parque 10', 'Casa', 'Rua Rio Purus, 88 - Parque 10 de Novembro', '69054-690', 2, 2600, 150, 3, 2],
         ['Sala comercial Djalma Batista', 'Sala comercial', 'Av. Djalma Batista, 1661, sala 305 - Chapada', '69050-010', 2, 1800, 40, 0, 1],
         ['Apartamento Flores', 'Apartamento', 'Av. Margarita, 900, ap 304 - Flores', '69058-030', 0, 1600, 60, 2, 1],
         ['Casa Aleixo', 'Casa', 'Rua Belo Horizonte, 12 - Aleixo', '69060-020', 1, 2000, 120, 3, 2]]
            .forEach(([titulo, tipo_imovel, endereco, cep, lo, valor, area, quartos, banheiros]) => db.imoveis.push({
                id_imovel: novoId(), titulo, tipo_imovel, endereco, cidade: 'Manaus', uf: 'AM', cep, id_locador: L(lo),
                valor_renda: valor, area, quartos, banheiros, observacoes: '', foto: null }));
        [[0, 0, 5, 30, 20, 10], [1, 1, 10, 14, 520, 10], [2, 2, 1, 10, 400, 8], [3, 3, 15, 6, 720, 10],
         [4, 4, 20, 20, 300, 10], [5, 5, 25, 3, 990, 12], [6, 6, 10, 8, 600, 10]]
            .forEach(([im, lt, dia, mesesAtras, fimDias, taxa]) => {
                const imovel = db.imoveis[im];
                const id = novoId();
                db.contratos.push({ id_contrato: id, id_imovel: imovel.id_imovel, id_locador: imovel.id_locador, id_locatario: T(lt),
                    data_inicio: venc(comp(-mesesAtras), Math.min(dia, 28)), data_fim: somaDias(fimDias), valor_aluguel: imovel.valor_renda,
                    dia_vencimento: dia, taxa_adm_percent: taxa, indice_reajuste: 'IGP-M', garantia: 'Caução de 3 meses', observacoes: '',
                    status: 'Ativo', aviso_30d_enviado_em: fimDias <= 30 ? somaDias(-5) + ' 08:00:00' : null });
                const vA = venc(comp(-1), dia);
                db.cobrancas.push({ id_cobranca: novoId(), id_contrato: id, competencia: comp(-1), valor: imovel.valor_renda, data_vencimento: vA,
                    status: 'Pago', data_pagamento: vA, valor_pago: imovel.valor_renda, forma: 'Asaas', link_pagamento: null, repasse_status: 'Repassado', repasse_data: vA });
                const venceu = dia < diaHoje, atrasado = venceu && im === 2;
                const pago = (venceu && !atrasado) || (!venceu && dia <= diaHoje + 5);
                const pagoEm = pago ? venc(comp(0), Math.max(1, Math.min(dia - 1, diaHoje))) : null;
                db.cobrancas.push({ id_cobranca: novoId(), id_contrato: id, competencia: comp(0), valor: imovel.valor_renda, data_vencimento: venc(comp(0), dia),
                    status: pago ? 'Pago' : 'Pendente', data_pagamento: pagoEm, valor_pago: pago ? imovel.valor_renda : null, forma: 'Asaas',
                    link_pagamento: 'https://www.asaas.com/', repasse_status: pago && venceu ? 'Repassado' : 'Pendente', repasse_data: pago && venceu ? pagoEm : null });
            });
        [['Yasmim', 'Energia do escritório', 280, 3], ['Yasmim', 'Internet', 120, 4], ['Recepção', 'Material de escritório', 85.5, 6]]
            .forEach(([responsavel, descricao, valor, dia]) => db.gastos.push({ id_gasto: novoId(), responsavel, descricao, valor, data: venc(comp(0), Math.min(dia, diaHoje)) }));
        return db;
    }

    let db;
    try { db = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { db = null; }
    if (!db) db = dadosIniciais();
    const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(db));
    salvar();
    const novoId = () => { db.seq++; return db.seq; };
    // Exemplos das novidades (uma vez só, também para quem já tinha a demonstração aberta)
    if (!db.exemplosV2) {
        db.exemplosV2 = true;
        db.descontos = db.descontos || [];
        const mes = new Date().toLocaleDateString('sv-SE').slice(0, 7);
        const ativo = db.contratos.find(c => c.status === 'Ativo' && c.id_locador);
        if (ativo) db.descontos.push({ id_desconto: novoId(), id_imovel: ativo.id_imovel, id_locador: ativo.id_locador, competencia: mes, descricao: 'IPTU (parcela)', valor: 85 });
        salvar();
    }

    if (!db.exemplosV4) {
        db.exemplosV4 = true;
        const civis = ['casado(a)', 'solteiro(a)', 'divorciado(a)'], prof = ['empresário(a)', 'professor(a)', 'engenheiro(a)', 'enfermeiro(a)', 'advogado(a)', 'analista de sistemas'];
        db.locadores.forEach((p, i) => {
            if (p.rg) return;
            Object.assign(p, { nacionalidade: 'brasileiro(a)', estado_civil: civis[i % 3], profissao: prof[i % prof.length],
                rg: `${String(1234567 + i * 98765).slice(0, 7)}-${i % 9} SSP/AM`, endereco: `Rua das Flores, ${100 + i * 17}, Centro, Manaus/AM` });
        });
        db.contratos.forEach(c => { if (c.caucao_valor == null) Object.assign(c, { caucao_valor: c.valor_aluguel, prazo_caucao_dias: 15, multa_rescisao_meses: 3 }); });
        salvar();
    }
    if (!db.exemplosV3) {
        db.exemplosV3 = true;
        db.contratos.forEach((c, i) => {
            if (c.matricula_agua) return;
            c.matricula_agua = String(1048230 + i * 7311);
            c.matricula_energia = String(70021450 + i * 15377);
            c.inscricao_iptu = '01.05.' + String(220 + i * 13).padStart(3, '0') + '.0' + (i + 1) + '.000';
        });
        salvar();
    }

    // ---------- consultas ----------
    const pessoa = (id) => db.locadores.find(p => p.id_locador == id) || {};
    const imovelDe = (id) => db.imoveis.find(i => i.id_imovel == id) || {};
    function contratoCompleto(c) {
        const i = imovelDe(c.id_imovel), lo = pessoa(c.id_locador), lt = pessoa(c.id_locatario);
        return { ...c, dias_para_vencer: diasAte(c.data_fim), imovel_titulo: i.titulo, imovel_endereco: i.endereco, imovel_cidade: i.cidade,
            imovel_uf: i.uf, imovel_cep: i.cep, locador_nome: lo.nome, locador_cpf: lo.cpf_cnpj, locador_email: lo.email,
            locador_telefone: lo.telefone, locador_dados_bancarios: lo.dados_bancarios, locatario_nome: lt.nome, locatario_cpf: lt.cpf_cnpj,
            locatario_email: lt.email, locatario_telefone: lt.telefone,
            ...Object.fromEntries(['nacionalidade', 'estado_civil', 'profissao', 'rg', 'endereco'].flatMap(k => [['locador_' + k, lo[k]], ['locatario_' + k, lt[k]]])) };
    }
    function linhaMes(cb) {
        const c = contratoCompleto(db.contratos.find(x => x.id_contrato == cb.id_contrato));
        const base = Number(cb.status === 'Pago' ? (cb.valor_pago ?? cb.valor) : cb.valor);
        const adm = Math.round(base * Number(c.taxa_adm_percent)) / 100;
        return { ...cb, valor_recebido: cb.valor_pago ?? cb.valor, dia_vencimento: c.dia_vencimento, taxa_adm_percent: c.taxa_adm_percent,
            id_locador: c.id_locador, id_imovel: c.id_imovel, imovel_titulo: c.imovel_titulo, imovel_endereco: c.imovel_endereco, locador_nome: c.locador_nome,
            locador_dados_bancarios: c.locador_dados_bancarios, locatario_nome: c.locatario_nome,
            data_inicio: c.data_inicio, data_fim: c.data_fim, valor_aluguel: c.valor_aluguel, recebimento: c.recebimento || 'Imobiliaria',
            ...(c.recebimento === 'Locador' ? { direto_locador: 1 } : {}),
            atrasado: cb.status === 'Pendente' && cb.data_vencimento < hoje() ? 1 : 0,
            valor_base: base, valor_adm: adm, valor_repasse: c.recebimento === 'Locador' ? 0 : Math.round((base - adm) * 100) / 100,
            adm_a_receber: c.recebimento === 'Locador' ? adm : 0 };
    }
    const descontosDe = (c, idLocador) => (db.descontos || []).filter(d => d.competencia === c && (idLocador === undefined || (idLocador ? d.id_locador == idLocador : !d.id_locador)))
        .map(d => ({ ...d, imovel_titulo: (db.imoveis.find(i => i.id_imovel == d.id_imovel) || {}).titulo }));
    const linhasMes = (c) => db.cobrancas.filter(x => x.competencia === c && x.status !== 'Cancelado').map(linhaMes);
    const soma = (l, campo) => Math.round(l.reduce((s, x) => s + Number(x[campo] || 0), 0) * 100) / 100;


    // ---------- atraso, recibo e extrato (iguais ao servidor) ----------
    const MULTA_PERCENT = 10, JUROS_MES_PERCENT = 1, DIAS_TOLERANCIA = 3;
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const dataBR = (d) => d ? String(d).slice(0, 10).split('-').reverse().join('/') : '---';
    function calcularAtraso(valor, vencimento, dataPagamento) {
        const v = Number(valor || 0);
        const dias = Math.floor((new Date(dataPagamento) - new Date(vencimento)) / 86400000);
        if (!(dias > 0)) return { dias: 0, multa: 0, juros: 0, total: v };
        if (dias <= DIAS_TOLERANCIA) return { dias, multa: 0, juros: 0, total: v, tolerancia: true };
        const multa = Math.round(v * MULTA_PERCENT) / 100;
        const juros = Math.round(v * (JUROS_MES_PERCENT / 100 / 30) * (dias - DIAS_TOLERANCIA) * 100) / 100;
        return { dias, multa, juros, total: Math.round((v + multa + juros) * 100) / 100 };
    }
    function cobrancaCompleta(id) {
        const cb = db.cobrancas.find(x => x.id_cobranca == id);
        if (!cb) return null;
        const l = linhaMes(cb), ct = contratoCompleto(db.contratos.find(x => x.id_contrato == cb.id_contrato));
        return { ...l, locatario_cpf: ct.locatario_cpf, locatario_email: ct.locatario_email, locatario_telefone: ct.locatario_telefone };
    }
    function htmlRecibo(cb) {
    const recebido = Number(cb.valor_pago || cb.valor);
    const extra = Math.round((recebido - Number(cb.valor)) * 100) / 100;
    const mes = cb.competencia.split('-').reverse().join('/');
    return `
<div style="font-family: Arial, sans-serif; max-width: 720px; margin: 30px auto; color: #222; border: 1px solid #ddd; border-radius: 12px; padding: 32px;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1b4332;padding-bottom:12px;margin-bottom:20px">
    <div><div style="font-size:24px;font-weight:bold;color:#1b4332">Edina Silva</div><div style="font-size:12px;color:#666">Escritório Imobiliário · Manaus/AM</div></div>
    <div style="text-align:right"><div style="font-size:18px;font-weight:bold">RECIBO DE ALUGUEL</div><div style="font-size:13px;color:#666">Nº ${cb.id_cobranca} · ${mes}</div></div>
  </div>
  <p style="font-size:22px;font-weight:bold;text-align:right;margin:0 0 18px">${moeda(recebido)}</p>
  <p style="line-height:1.7">Recebemos de <strong>${esc(cb.locatario_nome || '---')}</strong>${cb.locatario_cpf ? `, CPF/CNPJ ${esc(cb.locatario_cpf)}` : ''},
  a importância de <strong>${moeda(recebido)}</strong>, referente ao aluguel de <strong>${mes}</strong> do imóvel
  <strong>${esc(cb.imovel_titulo)}</strong> (${esc(cb.imovel_endereco || '')}).</p>
  <table style="width:100%;border-collapse:collapse;font-size:14px;margin:18px 0">
    <tr><td style="padding:6px 0;color:#666">Vencimento</td><td style="text-align:right">${dataBR(cb.data_vencimento)}</td></tr>
    <tr><td style="padding:6px 0;color:#666">Data do pagamento</td><td style="text-align:right">${dataBR(cb.data_pagamento)}</td></tr>
    <tr><td style="padding:6px 0;color:#666">Aluguel</td><td style="text-align:right">${moeda(cb.valor)}</td></tr>
    ${extra > 0 ? `<tr><td style="padding:6px 0;color:#666">Multa e juros por atraso</td><td style="text-align:right">${moeda(extra)}</td></tr>` : ''}
    ${extra < 0 ? `<tr><td style="padding:6px 0;color:#666">Desconto</td><td style="text-align:right">${moeda(-extra)}</td></tr>` : ''}
    <tr style="border-top:1px solid #ddd;font-weight:bold"><td style="padding:8px 0">Total pago</td><td style="text-align:right">${moeda(recebido)}</td></tr>
  </table>
  <p style="font-size:13px;color:#666">Forma: ${cb.forma === 'Asaas' ? 'boleto/PIX/cartão (Asaas)' : 'pagamento direto à imobiliária'}.</p>
  <p style="margin-top:50px;text-align:center"><span style="display:inline-block;border-top:1px solid #222;padding-top:6px;min-width:260px">Escritório Imobiliário Edina Silva</span></p>
  <p style="text-align:center;font-size:12px;color:#888">Manaus/AM, ${dataBR(cb.data_pagamento)}</p>
</div>`;
}
    function htmlExtrato(idLocador, competencia) {
        const hojeISO = hoje;
        const itens = linhasMes(competencia).filter(l => idLocador ? l.id_locador == idLocador : !l.id_locador).sort((a, b) => a.dia_vencimento - b.dia_vencimento);
        if (!itens.length) return '<p>Nada para este locador neste mês.</p>';
        const descontos = descontosDe(competencia, idLocador);
        const pagos = itens.filter(l => l.status === 'Pago');
        const soma = (lista, campo) => Math.round(lista.reduce((s, x) => s + Number(x[campo] || 0), 0) * 100) / 100;
        const [ano, mes] = competencia.split('-');
        const nomeMes = new Date(Number(ano), Number(mes) - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        const td = 'style="padding:8px 6px;border-bottom:1px solid #eee"';
        return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Extrato ${esc(itens[0].locador_nome || '')} - ${mes}/${ano}</title>
<style>body{font-family:Arial,sans-serif;color:#222;max-width:900px;margin:30px auto;padding:0 20px} th{text-align:left;font-size:12px;color:#666;text-transform:uppercase;padding:8px 6px;border-bottom:2px solid #1b4332}
.aviso{font-size:13px;text-align:center;color:#666} @media print {.aviso{display:none}}</style></head><body>
<p class="aviso">Para salvar em PDF ou imprimir, aperte Ctrl+P.</p>
<div style="display:flex;justify-content:space-between;border-bottom:2px solid #1b4332;padding-bottom:12px;margin-bottom:20px">
  <div><div style="font-size:24px;font-weight:bold;color:#1b4332">Edina Silva</div><div style="font-size:12px;color:#666">Escritório Imobiliário · Manaus/AM</div></div>
  <div style="text-align:right"><div style="font-size:18px;font-weight:bold">EXTRATO DO PROPRIETÁRIO</div><div style="font-size:13px;color:#666">${esc(nomeMes)}</div></div>
</div>
<p><strong>Proprietário(a):</strong> ${esc(itens[0].locador_nome || 'Sem locador')}<br>
<strong>Dados bancários:</strong> ${esc(itens[0].locador_dados_bancarios || 'não cadastrados')}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px">
<tr><th>Imóvel</th><th>Locatário</th><th>Venc.</th><th>Situação</th><th style="text-align:right">Recebido</th><th style="text-align:right">Taxa ADM</th><th style="text-align:right">Líquido</th></tr>
${itens.map(l => `<tr><td ${td}>${esc(l.imovel_titulo)}<br><small style="color:#666">Contrato ${dataBR(l.data_inicio)} a ${dataBR(l.data_fim)}</small></td><td ${td}>${esc(l.locatario_nome || '---')}</td><td ${td}>${dataBR(l.data_vencimento)}</td>
<td ${td}>${l.status === 'Pago' ? `Pago em ${dataBR(l.data_pagamento)}${l.repasse_status === 'Repassado' ? `<br><small>Repassado em ${dataBR(l.repasse_data)}</small>` : ''}` : 'Aguardando pagamento'}</td>
<td ${td} align="right">${l.status === 'Pago' ? moeda(l.valor_base) : '---'}</td>
<td ${td} align="right">${l.status === 'Pago' ? '- ' + moeda(l.valor_adm) + ` <small>(${Number(l.taxa_adm_percent)}%)</small>` : '---'}</td>
<td ${td} align="right"><strong>${l.direto_locador ? '<small>pago direto ao locador</small>' : l.status === 'Pago' ? moeda(l.valor_repasse) : '---'}</strong></td></tr>`).join('')}
</table>
<table style="margin-left:auto;margin-top:20px;font-size:15px">
<tr><td style="padding:4px 16px;color:#666">Total recebido</td><td align="right">${moeda(soma(pagos, 'valor_base'))}</td></tr>
<tr><td style="padding:4px 16px;color:#666">Taxa de administração</td><td align="right">- ${moeda(soma(pagos, 'valor_adm'))}</td></tr>
${soma(pagos, 'adm_a_receber') > 0 ? `<tr><td style="padding:4px 16px;color:#b02a37">Taxa ADM dos aluguéis pagos direto ao locador (a pagar à imobiliária)</td><td align="right" style="color:#b02a37">${moeda(soma(pagos, 'adm_a_receber'))}</td></tr>` : ''}
${descontos.map(d => `<tr><td style="padding:4px 16px;color:#666">${esc(d.descricao)} <small>(${esc(d.imovel_titulo || '')})</small></td><td align="right">- ${moeda(d.valor)}</td></tr>`).join('')}
<tr style="font-weight:bold;font-size:18px"><td style="padding:8px 16px">Valor a repassar</td><td align="right" style="color:#1b4332">${moeda(soma(pagos, 'valor_repasse') - soma(descontos, 'valor'))}</td></tr>
</table>
<p style="font-size:12px;color:#888;margin-top:40px">Emitido em ${dataBR(hojeISO())} por Escritório Imobiliário Edina Silva.</p>
</body></html>`;
    }

    // ---------- reajuste anual (na demonstração o índice é fixo) ----------
    const INDICES_DEMO = { 'IGP-M': 4.28, 'IPCA': 4.45, 'INPC': 4.31, 'IGP-DI': 4.12 };
    function aniversarios(dataInicio, hoje) {
    const [a, m, d] = dataInicio.slice(0, 10).split('-').map(Number);
    const naData = (anos) => {
        const ultimo = new Date(Date.UTC(a + anos, m, 0)).getUTCDate();
        return `${a + anos}-${String(m).padStart(2, '0')}-${String(Math.min(d, ultimo)).padStart(2, '0')}`;
    };
    let anos = 1;
    while (naData(anos) < hoje) anos++;
    return { anterior: anos > 1 ? naData(anos - 1) : null, proximo: naData(anos) };
}
    function listaReajustes() {
        db.reajustes = db.reajustes || [];
        const h = hoje(), em30 = somaDias(30), lista = [];
        db.contratos.filter(c => c.status === 'Ativo').forEach(c => {
            const { anterior, proximo } = aniversarios(c.data_inicio, h);
            const feito = db.reajustes.filter(r => r.id_contrato == c.id_contrato).map(r => r.data_reajuste).sort().pop();
            let data = null;
            if (anterior && (!feito || feito < anterior)) data = anterior;
            else if (proximo <= em30 && (!feito || feito < proximo)) data = proximo;
            if (!data || data >= c.data_fim) return;
            const cc = contratoCompleto(c), pct = INDICES_DEMO[c.indice_reajuste || 'IGP-M'] ?? 4.28;
            lista.push({ id_contrato: c.id_contrato, imovel_titulo: cc.imovel_titulo, locatario_nome: cc.locatario_nome,
                indice_reajuste: c.indice_reajuste || 'IGP-M', data_reajuste: data, atrasado: data < h, valor_atual: Number(c.valor_aluguel),
                percentual: pct, indice_ate: 'demonstração', valor_novo: Math.round(c.valor_aluguel * (1 + pct / 100) * 100) / 100,
                ultimo_reajuste: feito || null, erro_indice: null });
        });
        return lista;
    }

    // Comprovante de repasse: fica guardado neste navegador e abre em comprovante.html
    function guardarComprovante(cb, b) {
        if (!b.comprovante_base64) return null;
        if (!/\.(pdf|jpe?g|png|webp)$/i.test(b.comprovante_nome || '')) return 'Comprovante deve ser PDF, JPG, PNG ou WEBP.';
        db.comprovantes = db.comprovantes || {};
        const antes = db.comprovantes[cb.id_cobranca];
        db.comprovantes[cb.id_cobranca] = b.comprovante_base64;
        try { localStorage.setItem(CHAVE, JSON.stringify(db)); }
        catch (e) { if (antes) db.comprovantes[cb.id_cobranca] = antes; else delete db.comprovantes[cb.id_cobranca]; return 'Arquivo grande demais para a demonstração. Tente uma foto menor.'; }
        cb.repasse_comprovante = 'comprovante.html?id=' + cb.id_cobranca;
        return null;
    }

    function gerarCobranca(idContrato, c) {
        const ct = db.contratos.find(x => x.id_contrato == idContrato);
        if (!ct || ct.status !== 'Ativo') throw new Error('Contrato encerrado.');
        if (db.cobrancas.some(x => x.id_contrato == idContrato && x.competencia === c)) return;
        db.cobrancas.push({ id_cobranca: novoId(), id_contrato: ct.id_contrato, competencia: c, valor: ct.valor_aluguel,
            data_vencimento: venc(c, ct.dia_vencimento), status: 'Pendente', data_pagamento: null, valor_pago: null,
            forma: ct.recebimento === 'Locador' ? 'Direto' : 'Asaas', link_pagamento: ct.recebimento === 'Locador' ? null : 'https://www.asaas.com/', repasse_status: 'Pendente', repasse_data: null });
    }

    function validarVistoria(b) {
        if (!['Entrada', 'Saída'].includes(b.tipo)) return 'Escolha se é vistoria de entrada ou de saída.';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(b.data || '')) return 'Data da vistoria inválida.';
        return null;
    }
    const montarItensDemo = (itens) => (itens || []).filter(i => String(i.comodo || '').trim()).map(i => ({
        comodo: String(i.comodo).trim(), estado: i.estado || 'Bom', observacao: i.observacao || '', fotos: [...(i.fotos || []), ...(i.fotos_novas || [])] }));
    function laudoDemo(id) {
        const v = (db.vistorias || []).find(x => x.id_vistoria == id);
        if (!v) return '<p>Vistoria não encontrada.</p>';
        const entrada = v.tipo === 'Saída' ? [...db.vistorias].filter(x => x.id_contrato == v.id_contrato && x.tipo === 'Entrada').sort((a, b) => b.data.localeCompare(a.data))[0] || null : null;
        return window.htmlLaudo(v, contratoCompleto(db.contratos.find(c => c.id_contrato == v.id_contrato) || {}), entrada);
    }

    // ---------- rotas ----------
    const DIAS = [1, 5, 10, 15, 20, 25, 30];
    function validarContrato(b) {
        if (!b.id_imovel || !b.id_locatario) return 'Escolha o imóvel e o locatário.';
        if (!b.data_inicio || !b.data_fim) return 'Informe início e fim do contrato.';
        if (b.data_fim <= b.data_inicio) return 'A data de fim tem que ser depois do início.';
        if (!(Number(b.valor_aluguel) > 0)) return 'Informe o valor do aluguel.';
        if (!DIAS.includes(Number(b.dia_vencimento))) return 'Dia de vencimento deve ser 1, 5, 10, 15, 20, 25 ou 30.';
        return null;
    }
    const erro = (status, msg) => ({ status, json: { erro: msg } });
    const ok = (json, status = 200) => ({ status, json });

    // ---------- modelos e histórico ----------
    const usuarioDemo = () => localStorage.getItem(CHAVE + '-nome') || 'Visitante';
    const agoraDemo = () => { const d = new Date(); return `${iso(d)} ${d.toTimeString().slice(0, 8)}`; };
    function modeloDemo(chave) {
        const padrao = Modelos.PADRAO[chave], salvo = (db.modelos || {})[chave];
        return salvo ? { ...padrao, chave, assunto: salvo.assunto ?? padrao.assunto, conteudo: salvo.conteudo, personalizado: true,
                         atualizado_por: salvo.atualizado_por, atualizado_em: salvo.atualizado_em }
                     : { ...padrao, chave, personalizado: false };
    }
    function emailDemo(chave, modelo, cb) {
        const texto = { locatario_nome: cb.locatario_nome || 'Cliente', imovel_titulo: cb.imovel_titulo || '', imovel_endereco: cb.imovel_endereco || '',
            data_fim: dataBR((db.contratos.find(c => c.id_contrato == cb.id_contrato) || {}).data_fim), valor: moeda(cb.valor), vencimento: dataBR(cb.data_vencimento),
            mes: String(cb.competencia).split('-').reverse().join('/'), valor_pago: moeda(cb.valor_pago || cb.valor), data_pagamento: dataBR(cb.data_pagamento),
            regras_atraso: `Tolerância de ${DIAS_TOLERANCIA} dias após o vencimento. Depois disso: multa de ${MULTA_PERCENT}% e juros de ${JUROS_MES_PERCENT}% ao mês.` };
        const html = Object.fromEntries(Object.entries(texto).map(([k, v]) => [k, esc(v)]));
        html.botao_pagamento = cb.link_pagamento ? `<a href="${esc(cb.link_pagamento)}" style="background:#1b4332;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Pagar agora (boleto, PIX ou cartão)</a>` : '';
        html.recibo = chave === 'email_recibo' && cb.status === 'Pago' ? htmlRecibo(cb) : '';
        let corpo = Modelos.preencher(modelo.conteudo, html, '');
        if (html.recibo && !/\{\{\s*recibo\s*\}\}/.test(modelo.conteudo)) corpo += html.recibo;
        corpo = corpo.replace(/<h([123])(?: style="([^"]*)")?>/g, (_, n, st) => `<h${n} style="color:#1b4332;${st || ''}">`);
        return { assunto: Modelos.preencher(modelo.assunto, { ...texto, botao_pagamento: '', recibo: '' }, '').trim(),
                 html: `<div style="font-family: Arial, sans-serif; color: #333; padding: 20px; line-height: 1.5;">${corpo}</div>` };
    }
    function rotuloDemo(tipo, id) {
        if (!id) return { texto: '', id_contrato: null };
        if (tipo === 'pessoa') { const p = pessoa(id); return { texto: p.nome || `pessoa nº ${id}` }; }
        if (tipo === 'imovel') { const i = imovelDe(id); return { texto: i.titulo ? `"${i.titulo}"` : `nº ${id}` }; }
        if (tipo === 'usuario') return { texto: `nº ${id}` };
        if (tipo === 'modelo') { const m = Modelos.PADRAO[id]; return { texto: m ? `"${m.titulo}"` : id }; }
        let idContrato = null, mes = '';
        if (tipo === 'contrato') idContrato = Number(id);
        if (tipo === 'vistoria') idContrato = ((db.vistorias || []).find(v => v.id_vistoria == id) || {}).id_contrato || null;
        if (tipo === 'cobranca') { const cb = db.cobrancas.find(x => x.id_cobranca == id); if (cb) { idContrato = cb.id_contrato; mes = `de ${cb.competencia.split('-').reverse().join('/')} do `; } }
        const c = db.contratos.find(x => x.id_contrato == idContrato);
        if (!c) return { texto: `nº ${id}`, id_contrato: null };
        const lt = pessoa(c.id_locatario);
        return { texto: `${mes}contrato nº ${idContrato} (${imovelDe(c.id_imovel).titulo}${lt.nome ? ' - ' + lt.nome : ''})`, id_contrato: Number(idContrato) };
    }
    // Igual ao servidor: guarda quem fez cada alteração
    function historicoDemo(metodo, caminho, corpo, antes, resposta) {
        const regra = Modelos.regraHistorico(metodo, caminho);
        if (!regra) return;
        let id = regra.id, item = antes;
        if (!id && regra.tipo && resposta && resposta.id) { id = resposta.id; item = rotuloDemo(regra.tipo, id); }
        const detalhe = Modelos.detalheHistorico(corpo);
        db.historico = db.historico || [];
        db.historico.push({ id_historico: db.historico.length + 1, quando: agoraDemo(), id_usuario: 1, usuario_nome: usuarioDemo(),
            acao: [regra.texto, item && item.texto].filter(Boolean).join(' ') + (detalhe ? ` · ${detalhe}` : ''),
            tipo: regra.tipo, id_alvo: id === null ? null : String(id), id_contrato: item ? item.id_contrato || null : null });
        if (db.historico.length > 2000) db.historico = db.historico.slice(-2000);
    }

    function rotear(metodo, caminho, q, b) {
        let m;
        if (caminho === '/api/login') {
            if (!b.email || !b.senha) return erro(401, 'Digite um e-mail e uma senha (na demonstração, qualquer um serve).');
            localStorage.setItem(CHAVE + '-logado', '1');
            const nome = String(b.email).split('@')[0].replace(/[._-]+/g, ' ').trim().replace(/(^|\s)\S/g, l => l.toUpperCase()) || 'Visitante';
            localStorage.setItem(CHAVE + '-nome', nome.slice(0, 60));
            return ok({ nome });
        }
        if (caminho === '/api/logout') { localStorage.removeItem(CHAVE + '-logado'); return ok({ mensagem: 'Até logo!' }); }
        // Área do locador (pública: o código no link faz o papel de senha)
        if ((m = caminho.match(/^\/api\/portal\/([^/]+)$/))) {
            const l = db.locadores.find(p => p.token_portal && p.token_portal === decodeURIComponent(m[1]));
            if (!l) return erro(404, 'Link inválido ou desativado. Peça um novo link à imobiliária.');
            const meses = [];
            for (let n = 0; n < 12; n++) {
                const c = comp(-n);
                const linhas = linhasMes(c).filter(x => x.id_locador == l.id_locador).sort((a, b) => a.dia_vencimento - b.dia_vencimento);
                if (!linhas.length) continue;
                meses.push({ competencia: c, linhas: linhas.map(x => ({ ...x, tem_comprovante: Boolean(x.repasse_comprovante) })), descontos: descontosDe(c, l.id_locador) });
            }
            return ok({ id_locador: l.id_locador, nome: l.nome, dados_bancarios: l.dados_bancarios, meses });
        }
        if (!localStorage.getItem(CHAVE + '-logado')) return erro(401, 'Faça login para continuar.');
        // ---------- texto só deste contrato ----------
        if ((m = caminho.match(/^\/api\/contratos\/(\d+)\/texto(\/previa)?$/))) {
            const c = db.contratos.find(x => x.id_contrato == m[1]);
            if (!c) return erro(404, 'Contrato não encontrado.');
            if (m[2] && metodo === 'POST') return ok({ html: ContratoModelo.htmlContrato(contratoCompleto(c), window.HABITAR_DEMO.corretora, Modelos.limparHtml(b.conteudo)) });
            if (metodo === 'GET') { const cc = contratoCompleto(c); return ok({ id_contrato: c.id_contrato, imovel_titulo: cc.imovel_titulo, locatario_nome: cc.locatario_nome,
                personalizado: Boolean(c.texto_personalizado), conteudo: c.texto_personalizado || modeloDemo('contrato').conteudo,
                editado_por: c.texto_editado_por, editado_em: c.texto_editado_em, campos: Modelos.camposDe('contrato') }); }
            if (metodo === 'PUT') {
                const conteudo = Modelos.limparHtml(b.conteudo);
                if (!conteudo.replace(/<[^>]+>/g, '').trim()) return erro(400, 'O texto não pode ficar vazio.');
                Object.assign(c, { texto_personalizado: conteudo, texto_editado_por: usuarioDemo(), texto_editado_em: agoraDemo() }); salvar();
                return ok({ mensagem: 'Texto deste contrato salvo!' });
            }
            if (metodo === 'DELETE') { delete c.texto_personalizado; delete c.texto_editado_por; delete c.texto_editado_em; salvar(); return ok({ mensagem: 'Este contrato voltou a usar o modelo.' }); }
        }
        // ---------- mesma mensagem do e-mail, para o WhatsApp ----------
        if ((m = caminho.match(/^\/api\/whatsapp\/([a-z_0-9]+)$/)) && metodo === 'GET') {
            const chave = m[1];
            if (!['email_aviso_30d', 'email_lembrete', 'email_recibo'].includes(chave)) return erro(404, 'Mensagem não encontrada.');
            const qs = q;
            let base, cb = {}, ct = {};
            if (qs.get('cobranca')) { cb = cobrancaCompleta(qs.get('cobranca')); if (!cb) return erro(404, 'Cobrança não encontrada.'); ct = db.contratos.find(x => x.id_contrato == cb.id_contrato) || {}; base = cb; }
            else { const c = db.contratos.find(x => x.id_contrato == qs.get('contrato')); if (!c) return erro(404, 'Contrato não encontrado.'); ct = c; base = contratoCompleto(c); }
            if (chave === 'email_recibo' && cb.status !== 'Pago') return erro(400, 'Esta cobrança ainda não foi paga.');
            const t = { locatario_nome: base.locatario_nome || 'Cliente', imovel_titulo: base.imovel_titulo || '', imovel_endereco: base.imovel_endereco || '',
                data_fim: dataBR(ct.data_fim), valor: moeda(cb.valor), vencimento: dataBR(cb.data_vencimento),
                mes: cb.competencia ? String(cb.competencia).split('-').reverse().join('/') : '', valor_pago: moeda(cb.valor_pago || cb.valor), data_pagamento: dataBR(cb.data_pagamento),
                regras_atraso: `Tolerância de ${DIAS_TOLERANCIA} dias após o vencimento. Depois disso: multa de ${MULTA_PERCENT}% e juros de ${JUROS_MES_PERCENT}% ao mês.` };
            const v = Object.fromEntries(Object.entries(t).map(([k, x]) => [k, esc(x)]));
            v.botao_pagamento = cb.link_pagamento ? `Para pagar (boleto, PIX ou cartão): ${esc(cb.link_pagamento)}` : '';
            v.recibo = chave === 'email_recibo' ? `Recibo: aluguel de ${v.mes} - ${v.imovel_titulo}<br>Valor pago: ${v.valor_pago}<br>Pago em: ${v.data_pagamento}` : '';
            const modelo = modeloDemo(chave);
            let texto = Modelos.paraWhatsapp(modelo.conteudo, v);
            if (v.recibo && !/\{\{\s*recibo\s*\}\}/.test(modelo.conteudo)) texto += '\n\n' + Modelos.paraWhatsapp('<p>' + v.recibo + '</p>', {});
            return ok({ telefone: base.locatario_telefone || '', nome: base.locatario_nome || '', texto });
        }
        // ---------- modelos (contrato e e-mails) ----------
        if (caminho === '/api/modelos' && metodo === 'GET') return ok(Object.keys(Modelos.PADRAO).map(k => ({ ...modeloDemo(k), campos: Modelos.camposDe(k) })));
        if ((m = caminho.match(/^\/api\/modelos\/([a-z_0-9]+)(\/previa)?$/))) {
            const chave = m[1], padrao = Modelos.PADRAO[chave];
            if (!padrao) return erro(404, 'Modelo não encontrado.');
            db.modelos = db.modelos || {};
            if (m[2] && metodo === 'POST') {
                const conteudo = Modelos.limparHtml(b.conteudo);
                if (chave === 'contrato') {
                    const c = [...db.contratos].sort((x, y) => (y.status === 'Ativo') - (x.status === 'Ativo') || y.id_contrato - x.id_contrato)[0];
                    if (!c) return erro(400, 'Cadastre um contrato para ver a prévia.');
                    if (!window.ContratoModelo) return erro(400, 'Recarregue a página.');
                    return ok({ html: ContratoModelo.htmlContrato(contratoCompleto(c), window.HABITAR_DEMO.corretora, conteudo) });
                }
                const cbx = [...db.cobrancas].sort((x, y) => (y.status === 'Pago') - (x.status === 'Pago') || y.id_cobranca - x.id_cobranca)[0];
                if (!cbx) return erro(400, 'Gere uma cobrança para ver a prévia.');
                const e = emailDemo(chave, { assunto: b.assunto, conteudo }, cobrancaCompleta(cbx.id_cobranca));
                return ok({ html: `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Prévia do e-mail</title></head><body style="background:#f4f4f4;margin:0;padding:20px">
<div style="max-width:720px;margin:0 auto;background:#fff;border-radius:10px;padding:6px 0"><p style="font:13px Arial;color:#666;padding:0 20px"><b>Assunto:</b> ${esc(e.assunto)}</p>${e.html}</div></body></html>` });
            }
            if (metodo === 'PUT') {
                const conteudo = Modelos.limparHtml(b.conteudo);
                if (!conteudo.replace(/<[^>]+>/g, '').trim()) return erro(400, 'O texto não pode ficar vazio.');
                if (padrao.tipo === 'email' && !String(b.assunto || '').trim()) return erro(400, 'Escreva o assunto do e-mail.');
                db.modelos[chave] = { assunto: padrao.tipo === 'email' ? String(b.assunto).trim().slice(0, 255) : null, conteudo,
                    atualizado_por: usuarioDemo(), atualizado_em: agoraDemo() };
                return ok({ mensagem: 'Modelo salvo!' });
            }
            if (metodo === 'DELETE') { delete db.modelos[chave]; return ok({ mensagem: 'Voltou para o texto padrão.' }); }
        }
        // ---------- histórico ----------
        if (caminho === '/api/historico') {
            let lista = [...(db.historico || [])].reverse();
            if (q.get('tipo') && q.get('id')) lista = lista.filter(h => h.tipo === q.get('tipo') && String(h.id_alvo) === String(q.get('id')));
            if (q.get('contrato')) lista = lista.filter(h => String(h.id_contrato) === String(q.get('contrato')));
            if (q.get('usuario')) lista = lista.filter(h => h.usuario_nome === q.get('usuario'));
            if (q.get('busca')) { const t = q.get('busca').toLowerCase(); lista = lista.filter(h => h.acao.toLowerCase().includes(t)); }
            return ok(lista.slice(0, Math.min(Number(q.get('limite')) || 300, 1000)));
        }
        if (caminho === '/api/eu') return ok({ id: 1, nome: usuarioDemo() });
        if (caminho === '/api/inadimplencia') {
            const lista = db.cobrancas.filter(x => x.status === 'Pendente' && x.data_vencimento < hoje()).map(x => {
                const c = cobrancaCompleta(x.id_cobranca), ct = db.contratos.find(k => k.id_contrato == x.id_contrato);
                return { ...c, id_locatario: ct.id_locatario, locatario_telefone: pessoa(ct.id_locatario).telefone, atraso: calcularAtraso(x.valor, x.data_vencimento, hoje()) };
            }).sort((a, b) => a.data_vencimento.localeCompare(b.data_vencimento));
            const somaF = (f) => Math.round(lista.reduce((t, x) => t + Number(f(x) || 0), 0) * 100) / 100;
            return ok({ data: hoje(), lista, totais: { quantidade: lista.length, inquilinos: new Set(lista.map(x => x.id_locatario)).size,
                valor: somaF(x => x.valor), com_atraso: somaF(x => x.atraso.total), mais_de_30_dias: somaF(x => x.atraso.dias > 30 ? x.valor : 0) } });
        }
        if (caminho.startsWith('/api/usuarios')) {
            db.usuarios = db.usuarios || [{ id_usuario: 1, nome: 'Visitante', email: 'visitante@exemplo.com', ativo: true, criado_em: hoje() }];
            const id = Number((caminho.match(/\/(\d+)$/) || [])[1]);
            if (metodo === 'GET') return ok(db.usuarios.map(u => ({ ...u, sou_eu: u.id_usuario === 1 })));
            const nome = String(b.nome || '').trim(), email = String(b.email || '').trim().toLowerCase(), senha = String(b.senha || '');
            if (!nome) return erro(400, 'Informe o nome.');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro(400, 'E-mail inválido.');
            if ((!id || senha) && senha.length < 8) return erro(400, 'A senha precisa ter pelo menos 8 caracteres.');
            if (db.usuarios.some(u => u.email === email && u.id_usuario !== id)) return erro(409, 'Já existe um usuário com esse e-mail.');
            if (!id) { db.usuarios.push({ id_usuario: novoId(), nome, email, ativo: true, criado_em: hoje() }); return ok({ mensagem: `${nome} já pode entrar com ${email}. (Na demonstração não é criado de verdade.)` }, 201); }
            const u = db.usuarios.find(x => x.id_usuario === id);
            if (!u) return erro(404, 'Usuário não encontrado.');
            if (b.ativo === false && id === 1) return erro(400, 'Você não pode desativar o seu próprio acesso.');
            Object.assign(u, { nome, email, ativo: b.ativo !== false });
            return ok({ mensagem: senha ? 'Usuário atualizado e senha trocada!' : 'Usuário atualizado!' });
        }

        if (caminho === '/api/resumo') {
            const linhas = linhasMes(comp(0));
            const ocupados = db.imoveis.filter(i => db.contratos.some(c => c.id_imovel == i.id_imovel && c.status === 'Ativo')).length;
            const vencendo = db.contratos.filter(c => c.status === 'Ativo' && diasAte(c.data_fim) <= 30).map(contratoCompleto)
                .map(v => ({ id_contrato: v.id_contrato, imovel_titulo: v.imovel_titulo, locatario_nome: v.locatario_nome, data_fim: v.data_fim, dias: v.dias_para_vencer }));
            return ok({ competencia: comp(0), imoveis_total: db.imoveis.length, imoveis_ocupados: ocupados,
                contratos_ativos: db.contratos.filter(c => c.status === 'Ativo').length, vencendo,
                esperado: soma(linhas, 'valor_base'), recebido: soma(linhas.filter(l => l.status === 'Pago'), 'valor_base'),
                atrasado: soma(linhas.filter(l => l.atrasado), 'valor_base'),
                gastos: soma(db.gastos.filter(g => String(g.data).slice(0, 7) === comp(0)), 'valor') });
        }

        // Pessoas
        if (caminho === '/api/locadores' && metodo === 'GET') {
            if (!db.repasseDefinido) { // dias de repasse de exemplo
                db.repasseDefinido = true;
                db.locadores.filter(p => p.tipo_pessoa === 'Locador').forEach((p, i) => { if (p.dia_repasse == null) p.dia_repasse = [10, 15, 10][i] ?? null; });
            }
            return ok([...db.locadores].sort((a, b) => a.nome.localeCompare(b.nome)).map(p => {
                const ativos = db.contratos.filter(c => c.status === 'Ativo' && c.id_locatario == p.id_locador);
                return { ...p, dia_vencimento: ativos.length ? Math.min(...ativos.map(c => c.dia_vencimento)) : null,
                    imoveis_alugados: ativos.map(c => imovelDe(c.id_imovel).titulo).join(', ') || null };
            }));
        }
        if (caminho === '/api/locadores' && metodo === 'POST') {
            if (!b.nome) return erro(400, 'Nome é obrigatório.');
            const p = { id_locador: novoId(), tipo_pessoa: b.tipo_pessoa || 'Locador', ...Object.fromEntries(['nacionalidade', 'estado_civil', 'profissao', 'rg', 'endereco'].map(k => [k, b[k] || null])), nome: b.nome, cpf_cnpj: b.cpf_cnpj || '', email: b.email || '', telefone: b.telefone || '', dados_bancarios: b.dados_bancarios || '', dia_repasse: (Number(b.dia_repasse) >= 1 && Number(b.dia_repasse) <= 31) ? Number(b.dia_repasse) : null };
            db.locadores.push(p); return ok({ mensagem: 'Pessoa registada!', id: p.id_locador }, 201);
        }
        if ((m = caminho.match(/^\/api\/locadores\/(\d+)\/portal$/))) {
            const l = db.locadores.find(p => p.id_locador == m[1]);
            if (!l) return erro(404, 'Pessoa não encontrada.');
            if (metodo === 'POST') { l.token_portal = Array.from(crypto.getRandomValues(new Uint8Array(24)), x => x.toString(16).padStart(2, '0')).join(''); }
            if (metodo === 'DELETE') { l.token_portal = null; return ok({ mensagem: 'Link desativado.' }); }
            return ok({ link: l.token_portal ? `portal.html?c=${l.token_portal}` : null });
        }
        if ((m = caminho.match(/^\/api\/locadores\/(\d+)$/))) {
            const p = pessoa(m[1]);
            if (metodo === 'PUT') { Object.assign(p, { tipo_pessoa: b.tipo_pessoa, ...Object.fromEntries(['nacionalidade', 'estado_civil', 'profissao', 'rg', 'endereco'].map(k => [k, b[k] || null])), nome: b.nome, cpf_cnpj: b.cpf_cnpj, email: b.email, telefone: b.telefone, dados_bancarios: b.dados_bancarios, dia_repasse: (Number(b.dia_repasse) >= 1 && Number(b.dia_repasse) <= 31) ? Number(b.dia_repasse) : null }); return ok({ mensagem: 'Cadastro atualizado!' }); }
            if (metodo === 'DELETE') {
                if (db.contratos.some(c => c.status === 'Ativo' && (c.id_locador == m[1] || c.id_locatario == m[1]))) return erro(409, 'Esta pessoa tem contrato ativo. Encerre o contrato antes.');
                db.locadores = db.locadores.filter(x => x.id_locador != m[1]); return ok({ mensagem: 'Pessoa apagada!' });
            }
        }

        // Imóveis
        if (caminho === '/api/imoveis' && metodo === 'GET') {
            return ok(db.imoveis.map(i => {
                const c = db.contratos.find(x => x.id_imovel == i.id_imovel && x.status === 'Ativo');
                return { ...i, locador_nome: pessoa(i.id_locador).nome, locatario_atual: c ? pessoa(c.id_locatario).nome : null };
            }).sort((a, b) => a.titulo.localeCompare(b.titulo)));
        }
        if (caminho === '/api/imoveis' && metodo === 'POST') {
            const i = { id_imovel: novoId(), titulo: b.titulo, tipo_imovel: b.tipo_imovel, endereco: b.endereco, cidade: b.cidade || 'Manaus', uf: b.uf || 'AM', cep: b.cep || '',
                id_locador: Number(b.id_locador) || null, valor_renda: Number(b.valor_renda) || 0, area: b.area, quartos: b.quartos, banheiros: b.banheiros, observacoes: b.observacoes || '', foto: null };
            db.imoveis.push(i); return ok({ mensagem: 'Imóvel cadastrado com sucesso!', id: i.id_imovel }, 201);
        }
        if ((m = caminho.match(/^\/api\/imoveis\/(\d+)$/))) {
            const i = imovelDe(m[1]);
            if (metodo === 'PUT') { Object.assign(i, { titulo: b.titulo, tipo_imovel: b.tipo_imovel, endereco: b.endereco, cidade: b.cidade, uf: b.uf, cep: b.cep, id_locador: Number(b.id_locador) || null, valor_renda: Number(b.valor_renda) || 0, area: b.area, quartos: b.quartos, banheiros: b.banheiros, observacoes: b.observacoes }); return ok({ mensagem: 'Imóvel atualizado!' }); }
            if (metodo === 'DELETE') {
                if (db.contratos.some(c => c.status === 'Ativo' && c.id_imovel == m[1])) return erro(409, 'Este imóvel tem contrato ativo. Encerre o contrato antes.');
                db.imoveis = db.imoveis.filter(x => x.id_imovel != m[1]); return ok({ mensagem: 'Imóvel apagado com sucesso!' });
            }
        }

        // Contratos
        if (caminho === '/api/contratos' && metodo === 'GET') {
            return ok(db.contratos.filter(c => !q.get('status') || c.status === q.get('status')).map(contratoCompleto).map(({ texto_personalizado, ...c }) => ({ ...c, texto_editado: texto_personalizado ? 1 : 0 }))
                .sort((a, b) => a.dia_vencimento - b.dia_vencimento || String(a.imovel_titulo).localeCompare(b.imovel_titulo)));
        }
        if (caminho === '/api/contratos' && metodo === 'POST') {
            const e = validarContrato(b); if (e) return erro(400, e);
            const c = { id_contrato: novoId(), id_imovel: Number(b.id_imovel), id_locador: Number(b.id_locador) || imovelDe(b.id_imovel).id_locador, id_locatario: Number(b.id_locatario),
                data_inicio: b.data_inicio, data_fim: b.data_fim, valor_aluguel: Number(b.valor_aluguel), dia_vencimento: Number(b.dia_vencimento),
                taxa_adm_percent: Number(b.taxa_adm_percent) || 10, indice_reajuste: b.indice_reajuste || 'IGP-M', garantia: b.garantia || null, observacoes: b.observacoes || '', caucao_valor: Number(b.caucao_valor) || null, prazo_caucao_dias: Number(b.prazo_caucao_dias) || null, multa_rescisao_meses: Number(b.multa_rescisao_meses) || null, matricula_agua: b.matricula_agua || null, matricula_energia: b.matricula_energia || null, inscricao_iptu: b.inscricao_iptu || null, recebimento: b.recebimento === 'Locador' ? 'Locador' : 'Imobiliaria', status: 'Ativo', aviso_30d_enviado_em: null };
            db.contratos.push(c); return ok({ mensagem: 'Contrato criado!', id: c.id_contrato }, 201);
        }
        if ((m = caminho.match(/^\/api\/contratos\/(\d+)(\/[a-z0-9-]+)?$/))) {
            const c = db.contratos.find(x => x.id_contrato == m[1]);
            if (!c) return erro(404, 'Contrato não encontrado.');
            if (!m[2] && metodo === 'GET') return ok(contratoCompleto(c));
            if (!m[2] && metodo === 'PUT') {
                const e = validarContrato(b); if (e) return erro(400, e);
                if (b.data_fim !== c.data_fim) c.aviso_30d_enviado_em = null;
                Object.assign(c, { id_imovel: Number(b.id_imovel), id_locador: Number(b.id_locador) || null, id_locatario: Number(b.id_locatario), data_inicio: b.data_inicio, data_fim: b.data_fim,
                    valor_aluguel: Number(b.valor_aluguel), dia_vencimento: Number(b.dia_vencimento), taxa_adm_percent: Number(b.taxa_adm_percent) || 10, indice_reajuste: b.indice_reajuste, garantia: b.garantia, observacoes: b.observacoes, caucao_valor: Number(b.caucao_valor) || null, prazo_caucao_dias: Number(b.prazo_caucao_dias) || null, multa_rescisao_meses: Number(b.multa_rescisao_meses) || null, matricula_agua: b.matricula_agua || null, matricula_energia: b.matricula_energia || null, inscricao_iptu: b.inscricao_iptu || null, recebimento: b.recebimento === 'Locador' ? 'Locador' : 'Imobiliaria' });
                return ok({ mensagem: 'Contrato atualizado!' });
            }
            if (m[2] === '/encerrar') { c.status = 'Encerrado'; return ok({ mensagem: 'Contrato encerrado.' }); }
            if (m[2] === '/aviso-30-dias') { c.aviso_30d_enviado_em = hoje() + ' 09:00:00'; return ok({ mensagem: 'Aviso enviado por e-mail! (na demonstração, o e-mail não é enviado de verdade)' }); }
            if (m[2] === '/reajustes') return ok((db.reajustes || []).filter(r => r.id_contrato == c.id_contrato));
            if (m[2] === '/reajuste') {
                const pct = Number(String(b.percentual ?? '').replace(',', '.'));
                if (!Number.isFinite(pct) || pct < -50 || pct > 100) return erro(400, 'Percentual inválido.');
                const antigo = Number(c.valor_aluguel), novo = Math.round(antigo * (1 + pct / 100) * 100) / 100;
                db.reajustes = db.reajustes || [];
                db.reajustes.push({ id_reajuste: novoId(), id_contrato: c.id_contrato, data_reajuste: b.data_reajuste || hoje(), indice: c.indice_reajuste, percentual: pct, valor_antigo: antigo, valor_novo: novo });
                c.valor_aluguel = novo; imovelDe(c.id_imovel).valor_renda = novo;
                db.cobrancas.filter(x => x.id_contrato == c.id_contrato && x.status === 'Pendente' && x.data_vencimento >= (b.data_reajuste || hoje())).forEach(x => x.valor = novo);
                return ok({ mensagem: `Aluguel reajustado de ${moeda(antigo)} para ${moeda(novo)} (${String(pct).replace('.', ',')}%).`, valor_novo: novo });
            }
            if (m[2] === '/cobrancas') { gerarCobranca(c.id_contrato, b.competencia || comp(0)); return ok({ mensagem: 'Cobrança gerada!' }, 201); }
        }

        if (caminho === '/api/reajustes') return ok(listaReajustes());

        // Fotos do imóvel (ficam guardadas só neste navegador)
        if ((m = caminho.match(/^\/api\/imoveis\/(\d+)\/fotos(?:\/(\d+)(\/principal)?)?$/))) {
            db.fotos = db.fotos || [];
            const im = imovelDe(m[1]);
            if (!m[2] && metodo === 'GET') return ok(db.fotos.filter(f => f.id_imovel == m[1]).map(f => ({ ...f, url: f.arquivo })));
            if (!m[2] && metodo === 'POST') {
                const vagas = 10 - db.fotos.filter(f => f.id_imovel == m[1]).length;
                if (vagas <= 0) return erro(400, 'Este imóvel já tem 10 fotos. Apague alguma para colocar outra.');
                const novas = (b.fotos || []).filter(f => String(f).startsWith('data:image/')).slice(0, vagas);
                if (!novas.length) return erro(400, 'Nenhuma foto enviada.');
                const antes = JSON.stringify(db.fotos);
                novas.forEach(f => db.fotos.push({ id_foto: novoId(), id_imovel: Number(m[1]), arquivo: f }));
                try { localStorage.setItem(CHAVE, JSON.stringify(db)); }
                catch (e) { db.fotos = JSON.parse(antes); return erro(400, 'O navegador não tem mais espaço para fotos na demonstração. Apague algumas.'); }
                if (!im.foto) im.foto = novas[0];
                return ok({ mensagem: novas.length === 1 ? 'Foto adicionada!' : `${novas.length} fotos adicionadas!` }, 201);
            }
            const f = db.fotos.find(x => x.id_foto == m[2] && x.id_imovel == m[1]);
            if (!f) return erro(404, 'Foto não encontrada.');
            if (m[3]) { im.foto = f.arquivo; return ok({ mensagem: 'Foto principal alterada!' }); }
            db.fotos = db.fotos.filter(x => x !== f);
            if (im.foto === f.arquivo) im.foto = null;
            return ok({ mensagem: 'Foto apagada.' });
        }

        // Cobranças
        if (caminho === '/api/cobrancas' && metodo === 'GET') {
            const c = q.get('competencia') || comp(0);
            return ok(db.cobrancas.filter(x => x.competencia === c).map(linhaMes)
                .map(x => x.status === 'Pendente' ? { ...x, atraso: calcularAtraso(x.valor, x.data_vencimento, hoje()) } : x)
                .sort((a, b) => a.dia_vencimento - b.dia_vencimento));
        }
        if (caminho === '/api/cobrancas/gerar-mes') {
            const c = b.competencia || comp(0);
            if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(c)) return erro(400, 'Mês inválido (use AAAA-MM).');
            const ativos = db.contratos.filter(x => x.status === 'Ativo');
            ativos.forEach(x => gerarCobranca(x.id_contrato, c));
            return ok({ mensagem: `Cobranças de ${c} geradas: ${ativos.length} de ${ativos.length}. (Na demonstração, nada é enviado ao Asaas.)`, falhas: [] });
        }
        if ((m = caminho.match(/^\/api\/cobrancas\/(\d+)\/(atraso|lembrete|recibo\/enviar)$/))) {
            const cb = cobrancaCompleta(m[1]);
            if (!cb) return erro(404, 'Cobrança não encontrada.');
            if (m[2] === 'atraso') return ok(calcularAtraso(cb.valor, cb.data_vencimento, q.get('data') || hoje()));
            if (!cb.locatario_email) return erro(500, 'Locatário sem e-mail cadastrado.');
            if (m[2] === 'lembrete') return ok({ mensagem: `Lembrete enviado para ${cb.locatario_email}! (na demonstração, o e-mail não é enviado de verdade)` });
            if (cb.status !== 'Pago') return erro(400, 'Esta cobrança ainda não foi paga.');
            return ok({ mensagem: `Recibo enviado para ${cb.locatario_email}! (na demonstração, o e-mail não é enviado de verdade)` });
        }
        if ((m = caminho.match(/^\/api\/cobrancas\/(\d+)\/desfazer-baixa$/))) {
            const cb = db.cobrancas.find(x => x.id_cobranca == m[1]);
            if (!cb || cb.status !== 'Pago') return erro(400, 'Essa cobrança não está como paga.');
            if (cb.repasse_status === 'Repassado') return erro(400, 'O repasse ao locador já foi feito. Desfaça o repasse na Prestação de contas antes.');
            Object.assign(cb, { status: 'Pendente', data_pagamento: null, valor_pago: null });
            return ok({ mensagem: 'Pronto, a cobrança voltou para pendente.' });
        }
        if (caminho === '/api/cobrancas/sincronizar-asaas') {
            return ok({ verificadas: 0, pagas: 0, mensagem: 'Nenhum pagamento novo no Asaas. (na demonstração não há Asaas de verdade; no sistema real ele confere sozinho a cada 10 minutos)' });
        }
        if ((m = caminho.match(/^\/api\/cobrancas\/(\d+)\/(baixa|cancelar|repasse)$/))) {
            const cb = db.cobrancas.find(x => x.id_cobranca == m[1]);
            if (m[2] === 'baixa') { Object.assign(cb, { status: 'Pago', data_pagamento: b.data_pagamento || hoje(), valor_pago: Number(b.valor_pago) || cb.valor }); return ok({ mensagem: 'Pagamento registrado!' }); }
            if (m[2] === 'cancelar') { cb.status = 'Cancelado'; return ok({ mensagem: 'Cobrança cancelada.' }); }
            const rep = b.status === 'Repassado';
            const erroArq = guardarComprovante(cb, rep ? b : {});
            if (erroArq) return erro(400, erroArq);
            if (!rep) { delete db.comprovantes?.[cb.id_cobranca]; cb.repasse_comprovante = null; }
            Object.assign(cb, { repasse_status: rep ? 'Repassado' : 'Pendente', repasse_data: rep ? (b.data || hoje()) : null });
            return ok({ mensagem: rep ? 'Repasse confirmado!' : 'Repasse desfeito.' });
        }
        if ((m = caminho.match(/^\/api\/cobrancas\/(\d+)\/repasse\/comprovante$/))) {
            const cb = db.cobrancas.find(x => x.id_cobranca == m[1]);
            if (!cb || cb.repasse_status !== 'Repassado') return erro(400, 'Confirme o repasse antes.');
            if (!b.comprovante_base64) return erro(400, 'Escolha o arquivo do comprovante.');
            const erroArq = guardarComprovante(cb, b);
            return erroArq ? erro(400, erroArq) : ok({ mensagem: 'Comprovante anexado!' });
        }

        // Vistorias (fotos ficam no próprio navegador, em tamanho reduzido)
        if ((m = caminho.match(/^\/api\/contratos\/(\d+)\/vistorias$/))) {
            db.vistorias = db.vistorias || [];
            if (metodo === 'GET') return ok(db.vistorias.filter(v => v.id_contrato == m[1]).sort((a, b) => a.data.localeCompare(b.data))
                .map(v => ({ ...v, itens: undefined, comodos: v.itens.length, fotos: v.itens.reduce((t, i) => t + i.fotos.length, 0) })));
            const e = validarVistoria(b); if (e) return erro(400, e);
            const v = { id_vistoria: novoId(), id_contrato: Number(m[1]), tipo: b.tipo, data: b.data, responsavel: b.responsavel || '', observacoes: b.observacoes || '', itens: montarItensDemo(b.itens) };
            db.vistorias.push(v);
            try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch (x) { db.vistorias.pop(); return erro(400, 'Fotos demais para a demonstração (o navegador tem pouco espaço). Tente menos fotos.'); }
            return ok({ mensagem: 'Vistoria salva!', id: v.id_vistoria }, 201);
        }
        if ((m = caminho.match(/^\/api\/vistorias\/(\d+)$/))) {
            db.vistorias = db.vistorias || [];
            const v = db.vistorias.find(x => x.id_vistoria == m[1]);
            if (!v) return erro(404, 'Vistoria não encontrada.');
            if (metodo === 'GET') return ok(JSON.parse(JSON.stringify(v)));
            if (metodo === 'DELETE') { db.vistorias = db.vistorias.filter(x => x !== v); return ok({ mensagem: 'Vistoria apagada.' }); }
            const e = validarVistoria(b); if (e) return erro(400, e);
            const antes = JSON.stringify(v);
            Object.assign(v, { tipo: b.tipo, data: b.data, responsavel: b.responsavel || '', observacoes: b.observacoes || '', itens: montarItensDemo(b.itens) });
            try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch (x) { Object.assign(v, JSON.parse(antes)); return erro(400, 'Fotos demais para a demonstração (o navegador tem pouco espaço). Tente menos fotos.'); }
            return ok({ mensagem: 'Vistoria atualizada!' });
        }
        if (caminho === '/api/descontos' && metodo === 'GET') return ok(descontosDe(q.get('competencia') || comp(0)));
        if (caminho === '/api/descontos' && metodo === 'POST') {
            const valor = Number(b.valor);
            if (!Number(b.id_imovel)) return erro(400, 'Escolha o imóvel.');
            if (!String(b.descricao || '').trim()) return erro(400, 'Escreva a descrição (ex.: IPTU, condomínio, conserto).');
            if (!(valor > 0)) return erro(400, 'Digite o valor do desconto.');
            db.descontos = db.descontos || [];
            const d = { id_desconto: novoId(), id_imovel: Number(b.id_imovel), id_locador: Number(b.id_locador) || null, competencia: b.competencia, descricao: String(b.descricao).trim(), valor: Math.round(valor * 100) / 100 };
            db.descontos.push(d); return ok({ mensagem: 'Desconto lançado!', id: d.id_desconto }, 201);
        }
        if ((m = caminho.match(/^\/api\/descontos\/(\d+)$/)) && metodo === 'DELETE') {
            db.descontos = (db.descontos || []).filter(d => d.id_desconto != m[1]); return ok({ mensagem: 'Desconto removido.' });
        }
        // ---------- nota fiscal da ADM (simulada) ----------
        if (caminho === '/api/notas-fiscais' && metodo === 'GET') {
            const c = q.get('competencia') || comp(0);
            const st = { AUTHORIZED: 'Emitida', CANCELED: 'Cancelada' };
            return ok({ configurada: true, asaas: true, notas: (db.notas || []).filter(n => n.competencia === c).map(n => ({ ...n, status_texto: st[n.status] || n.status })) });
        }
        if ((m = caminho.match(/^\/api\/locadores\/(\d+)\/nota-fiscal$/)) && metodo === 'POST') {
            const c = b.competencia; db.notas = db.notas || [];
            if (db.notas.some(n => n.id_locador == m[1] && n.competencia === c && n.status !== 'CANCELED')) return erro(400, 'Já existe nota fiscal deste locador neste mês. Cancele a anterior para emitir outra.');
            const pagas = linhasMes(c).filter(l => l.id_locador == m[1] && l.status === 'Pago');
            const valor = Math.round(soma(pagas, 'valor_adm') * 100) / 100;
            if (valor <= 0) return erro(400, 'Não há taxa de administração de aluguel pago neste mês.');
            const id = Math.max(0, ...db.notas.map(n => n.id_nota)) + 1;
            db.notas.push({ id_nota: id, id_locador: Number(m[1]), competencia: c, valor, status: 'AUTHORIZED', numero: String(2026000 + id), pdf_url: null, criado_em: hoje() });
            salvar();
            return ok({ id_nota: id, mensagem: `Nota fiscal de ${moeda(valor)} emitida! (na demonstração, a nota não é enviada à prefeitura de verdade)` });
        }
        if ((m = caminho.match(/^\/api\/notas-fiscais\/(\d+)\/cancelar$/)) && metodo === 'POST') {
            const n = (db.notas || []).find(x => x.id_nota == m[1]); if (!n) return erro(404, 'Nota não encontrada.');
            n.status = 'CANCELED'; salvar(); return ok({ mensagem: 'Nota cancelada (demonstração).' });
        }
        if (caminho === '/api/prestacao') {
            return ok(linhasMes(q.get('competencia') || comp(0)).sort((a, b) => String(a.locador_nome).localeCompare(b.locador_nome) || a.dia_vencimento - b.dia_vencimento));
        }
        if (caminho === '/api/caixa') {
            const c = q.get('competencia') || comp(0);
            const entradas = linhasMes(c).sort((a, b) => a.dia_vencimento - b.dia_vencimento);
            const gastos = db.gastos.filter(g => String(g.data).slice(0, 7) === c);
            const pagos = entradas.filter(e => e.status === 'Pago');
            const adm = soma(pagos, 'valor_adm'), tg = soma(gastos, 'valor');
            return ok({ competencia: c, entradas, gastos, totais: { esperado: soma(entradas, 'valor_base'), recebido: soma(pagos, 'valor_base'), adm,
                repasse_devido: soma(pagos, 'valor_repasse'), repasse_feito: soma(pagos.filter(p => p.repasse_status === 'Repassado'), 'valor_repasse'),
                gastos: tg, saldo: Math.round((adm - tg) * 100) / 100 } });
        }

        // Despesas
        if (caminho === '/api/gastos' && metodo === 'GET') return ok([...db.gastos].sort((a, b) => b.id_gasto - a.id_gasto));
        if (caminho === '/api/gastos' && metodo === 'POST') {
            db.gastos.push({ id_gasto: novoId(), responsavel: b.nome_responsavel, descricao: b.descricao_despesa, valor: Number(b.valor), data: b.data || hoje() });
            return ok({ mensagem: 'Gasto registado com sucesso!' }, 201);
        }
        if ((m = caminho.match(/^\/api\/gastos\/(\d+)$/))) { db.gastos = db.gastos.filter(g => g.id_gasto != m[1]); return ok({ mensagem: 'Gasto apagado!' }); }

        // Documentos
        if (caminho.startsWith('/api/documentos')) {
            if (metodo === 'GET') return ok([]);
            return erro(400, 'Na versão de demonstração não é possível anexar arquivos.');
        }
        return erro(404, 'Rota não encontrada na demonstração.');
    }

    // ---------- intercepta as chamadas ao servidor ----------
    const fetchOriginal = window.fetch.bind(window);
    window.fetch = async function (entrada, opcoes = {}) {
        const url = new URL(typeof entrada === 'string' ? entrada : entrada.url, location.href);
        const i = url.pathname.indexOf('/api/');
        if (i === -1) return fetchOriginal(entrada, opcoes);
        const caminho = url.pathname.slice(i);
        let corpo = {};
        try { corpo = opcoes.body ? JSON.parse(opcoes.body) : {}; } catch (e) { corpo = {}; }
        let r;
        const metodo = (opcoes.method || 'GET').toUpperCase();
        const regra = metodo !== 'GET' && localStorage.getItem(CHAVE + '-logado') ? Modelos.regraHistorico(metodo, caminho) : null;
        const antes = regra && regra.id ? rotuloDemo(regra.tipo, regra.id) : null;
        try { r = rotear(metodo, caminho, url.searchParams, corpo); }
        catch (e) { r = erro(500, e.message); }
        if (regra && r.status < 400) { try { historicoDemo(metodo, caminho, corpo, antes, r.json); } catch (e) { /* ignora */ } }
        salvar();
        await new Promise(ok => setTimeout(ok, 120)); // parece um servidor de verdade
        return new Response(JSON.stringify(r.json), { status: r.status, headers: { 'Content-Type': 'application/json' } });
    };

    // Para a página do contrato preenchido
    window.HABITAR_DEMO = {
        corretora: { nome: 'Corretora Exemplo da Silva', qualificacao: 'brasileira, solteira, corretora responsável', rg: '0000000-0 SSP/AM', cpf: '000.000.000-00', endereco: 'Rua Exemplo, Nº 1, Bairro Centro' },
        modeloContrato: () => modeloDemo('contrato').conteudo,
        contrato: (id) => { const c = db.contratos.find(x => x.id_contrato == id); return c ? contratoCompleto(c) : null; },
        comprovante: (id) => (db.comprovantes || {})[id] || null,
        recibo: (id) => { const cb = cobrancaCompleta(id); return !cb ? 'Cobrança não encontrada.' : cb.status !== 'Pago' ? 'Esta cobrança ainda não foi paga.' : htmlRecibo(cb); },
        laudo: (id) => laudoDemo(id),
        extrato: (idLocador, competencia) => htmlExtrato(Number(idLocador) || 0, competencia || comp(0))
    };

    // ---------- faixa de aviso ----------
    function faixa() {
        if (document.getElementById('faixaDemo')) return;
        const d = document.createElement('div');
        d.id = 'faixaDemo';
        d.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:2000;background:#fff3cd;color:#664d03;font:600 13px Arial,sans-serif;padding:8px 16px;text-align:center;border-top:1px solid #ffe69c';
        d.innerHTML = 'Versão de demonstração com dados fictícios. Você pode clicar e cadastrar à vontade, nada é salvo de verdade. '
            + '<a href="#" style="color:#664d03;margin-left:8px" onclick="localStorage.removeItem(\'' + CHAVE + '\');location.reload();return false;">Recomeçar a demonstração</a>';
        document.body.appendChild(d);
        document.body.style.paddingBottom = '40px';
    }
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', faixa) : faixa();
})();
