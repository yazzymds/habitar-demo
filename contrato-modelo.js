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

    // c = contrato completo (com dados do imóvel, locador e locatário); corretora = { nome, qualificacao, rg, cpf, endereco }
    function htmlContrato(c, corretora = {}) {
        const meses = Math.round((new Date(iso(c.data_fim)) - new Date(iso(c.data_inicio))) / (1000 * 60 * 60 * 24 * 30.44));
        const direto = c.recebimento === 'Locador';
        const cidade = `${c.imovel_cidade || 'Manaus'}/${c.imovel_uf || 'AM'}`;
        const corNome = ou(corretora.nome).toUpperCase();
        const corQualif = `<strong>${corNome}</strong>, ${ou(corretora.qualificacao, 'corretora responsável')}, portadora do RG nº ${ou(corretora.rg)} e o CPF nº ${ou(corretora.cpf)}`;
        const caucaoMeses = Number(c.caucao_valor) > 0 && Number(c.valor_aluguel) > 0 ? Math.round(Number(c.caucao_valor) / Number(c.valor_aluguel)) : 0;
        const pagamento = direto
            ? `transferência bancária / Pix para a conta de titularidade do(a) LOCADOR(A): ${ou(c.locador_dados_bancarios)}`
            : `boleto bancário ou Pix enviado mensalmente pela CORRETORA, que repassa o valor ao(à) LOCADOR(A)`;
        const hoje = new Date(Date.now() - 4 * 60 * 60 * 1000); // horário de Manaus
        const dataAssinatura = `${hoje.getUTCDate()} de ${MESES[hoje.getUTCMonth()]} de ${hoje.getUTCFullYear()}`;
        const autorizacao = (empresa) => `<p>O LOCATÁRIO (A) e o LOCADOR (A) autorizam à senhora: ${corQualif}, para representar junto a ${empresa},
podendo requerer serviços, prestar informações, firmar compromisso, confessar dívidas, fazer parcelamento de débitos, solicitar
transferência de titularidade, retirada ou troca de contador, assim como os demais atos necessários para a regularização da
unidade consumidora em nome do LOCATÁRIO (A).</p>`;
        const assinatura = (papel, nome, cpf) => `<div class="ass"><div class="linha"></div>${papel}: ${ou(nome)}<br>CPF nº ${ou(cpf)}</div>`;

        return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Contrato de Locação nº ${esc(c.id_contrato)} - ${esc(c.locatario_nome || '')}</title>
<style>
  @page { size: A4; margin: 2cm 2cm 2cm 2.5cm; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 12pt; max-width: 800px; margin: 30px auto; line-height: 1.5; color: #111; padding: 0 20px; text-align: justify; }
  h1 { text-align: center; font-size: 14pt; margin: 10px 0 24px; }
  h2 { font-size: 12pt; margin: 20px 0 6px; page-break-after: avoid; }
  p { margin: 0 0 10px; } ul { margin: 0 0 10px; }
  .ass { margin-top: 50px; page-break-inside: avoid; } .ass .linha { border-top: 1px solid #111; width: 75%; margin-bottom: 4px; }
  .barra { position: sticky; top: 0; z-index: 5; background: #fff7d6; padding: 10px 14px; font-size: 13px; text-align: left;
           display: flex; justify-content: space-between; align-items: center; gap: 10px; border-radius: 8px; margin-bottom: 16px; }
  .barra button { background: #1b4332; color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-size: 14px; cursor: pointer; white-space: nowrap; }
  @media print { .barra, #faixaDemo { display: none !important; } body { margin: 0; padding: 0; max-width: none; } }
</style></head><body>
<div class="barra"><span>Confira os dados antes de assinar. Os espaços em branco (____) são dados que faltam no cadastro e podem ser
completados à mão. No botão, escolha <b>"Salvar como PDF"</b> para baixar ou mande direto para a impressora.</span>
<button onclick="window.print()">Baixar PDF / Imprimir</button></div>

<h1>CONTRATO DE LOCAÇÃO RESIDENCIAL</h1>

<p><strong>LOCADOR(A)</strong>: ${qualificacao(pessoa(c, 'locador'))}.</p>
<p><strong>LOCATÁRIO(A)</strong>: ${qualificacao(pessoa(c, 'locatario'))}.</p>
<p><strong>CORRETORA RESPONSÁVEL</strong>: ${corQualif}, residente e domiciliada nesta cidade, com endereço profissional na ${ou(corretora.endereco)}.</p>
<p>As partes acima qualificadas celebram o presente <strong>CONTRATO DE LOCAÇÃO RESIDENCIAL</strong>, mediante as cláusulas e condições seguintes:</p>

<h2>CLÁUSULA 1ª – DO OBJETO</h2>
<p>O(A) LOCADOR(A) dá em locação ao(à) LOCATÁRIO(A) o imóvel residencial situado na ${ou(c.imovel_endereco)},
${esc(cidade)}${c.imovel_cep ? ', CEP ' + esc(c.imovel_cep) : ''}.</p>
<ul>
<li>Código único / UC Energia: ${ou(c.matricula_energia)}</li>
<li>Matrícula Água: ${ou(c.matricula_agua)}</li>
<li>Inscrição Imobiliária (IPTU): ${ou(c.inscricao_iptu)}</li>
</ul>

<h2>CLÁUSULA 2ª – DO PRAZO DE VIGÊNCIA</h2>
<p>A locação terá o prazo determinado de ${qtdExtenso(meses)} meses, com início em ${dataBR(c.data_inicio)} e término em ${dataBR(c.data_fim)},
data em que o(a) LOCATÁRIO(A) se obriga a restituir o imóvel completamente desocupado e nas mesmas condições em que o recebeu,
independentemente de notificação judicial ou extrajudicial, salvo renovação expressa por escrito.</p>
<p>Parágrafo Único. Caso o(a) LOCATÁRIO(A) tenha interesse na renovação do contrato, deverá comunicar o(a) LOCADOR(A) por escrito
com antecedência mínima de 30 (trinta) dias do término da vigência.</p>

<h2>CLÁUSULA 3ª – DO VALOR, FORMA DE PAGAMENTO, REAJUSTE E MORA</h2>
<p>O aluguel mensal é fixado em ${dinheiro(c.valor_aluguel)}, com vencimento todo dia ${ou(c.dia_vencimento, '____')} de cada mês,
devendo ser pago mediante ${pagamento}.</p>
<p>Parágrafo Primeiro. O valor do aluguel será reajustado anualmente, a cada 12 (doze) meses de vigência, pela variação acumulada do
${esc(INDICES[c.indice_reajuste] || c.indice_reajuste || 'IGP-M/FGV')}, ou outro índice oficial que venha a substituí-lo, não se aplicando variação negativa.</p>
<p>Parágrafo Segundo. Após a data de vencimento, o(a) LOCATÁRIO(A) terá tolerância de 3 (três) dias corridos para pagamento sem acréscimos.
Ultrapassado esse prazo, incidirá multa moratória de 10% (dez por cento) sobre o valor do aluguel, acrescida de juros de mora de 1% (um por cento)
ao mês (calculados pro rata die) e atualização monetária em caso de atraso superior a 30 (trinta) dias.</p>

<h2>CLÁUSULA 4ª – DA GARANTIA LOCATÍCIA</h2>
<p>Para garantir o fiel cumprimento de todas as obrigações assumidas neste contrato, o(a) LOCATÁRIO(A) entrega ao(à) LOCADOR(A), na data da
assinatura deste instrumento, a título de caução em dinheiro, a importância de ${dinheiro(c.caucao_valor)}, equivalente a
${caucaoMeses ? qtdExtenso(caucaoMeses) : '____'} ${caucaoMeses === 1 ? 'mês' : 'meses'} de aluguel, nos termos dos artigos 37, inciso I, e 38, § 2º, da Lei nº 8.245/1991.</p>
<p>Parágrafo Primeiro. A caução destina-se a garantir o pagamento de eventuais aluguéis e encargos em atraso, multas contratuais e reparos
necessários para restituir o imóvel nas condições do Termo de Vistoria Inicial, ressalvado o desgaste natural decorrente do uso normal.</p>
<p>Parágrafo Segundo. A caução não poderá ser utilizada pelo(a) LOCATÁRIO(A) para o pagamento dos últimos meses de aluguel, salvo mediante
acordo expresso e por escrito entre as partes.</p>
<p>Parágrafo Terceiro. Encerrada a locação, realizada a vistoria final com a entrega das chaves e constatada a inexistência de débitos ou danos
ao imóvel, o(a) LOCADOR(A) restituirá o valor no prazo máximo de ${qtdExtenso(c.prazo_caucao_dias)} dias úteis. Havendo pendências, o(a) LOCADOR(A)
poderá reter o valor correspondente aos débitos ou reparos comprovados por orçamentos ou notas fiscais, devolvendo o saldo remanescente no mesmo prazo.</p>

<h2>CLÁUSULA 5ª – DOS ENCARGOS, TAXAS E TRIBUTOS</h2>
<p>Além do aluguel, são de responsabilidade exclusiva do(a) LOCATÁRIO(A), a partir da data de entrega das chaves e independentemente da troca
de titularidade, o pagamento de:</p>
<p>a) consumo de energia elétrica, água, esgoto e gás;</p>
<p>b) despesas ordinárias de condomínio, quando houver (art. 23, XII, da Lei nº 8.245/91);</p>
<p>c) IPTU e taxas municipais incidentes sobre o imóvel, quando houver.</p>
<p>Parágrafo Único. As despesas extraordinárias de condomínio (art. 22, parágrafo único, da Lei nº 8.245/91) são de responsabilidade exclusiva do(a) LOCADOR(A).</p>

<h2>CLÁUSULA 6ª – DA TRANSFERÊNCIA DE TITULARIDADE</h2>
${autorizacao('Amazonas Energia SA')}
${autorizacao('Empresa Manaus Ambiental')}

<h2>CLÁUSULA 7ª – DA CONSERVAÇÃO, REFORMAS E BENFEITORIAS</h2>
<p>O(A) LOCATÁRIO(A) obriga-se a zelar pela conservação, higiene e segurança do imóvel, devolvendo-o, ao término da locação, nas mesmas
condições de limpeza, funcionamento e pintura em que o recebeu, conforme Termo de Vistoria Inicial em anexo.</p>
<p>Parágrafo Primeiro. O(A) LOCATÁRIO(A) terá o prazo de 10 (dez) dias corridos após o recebimento das chaves para comunicar por escrito
eventuais vícios ou divergências não apontadas no Termo de Vistoria Inicial.</p>
<p>Parágrafo Segundo. <strong>É vedado alterar a estrutura do imóvel ou a cor original da pintura</strong> sem autorização prévia e por escrito
do(a) LOCADOR(A). Caso ocorra alteração não autorizada, o(a) LOCATÁRIO(A) deverá restaurar o imóvel ao padrão original antes da entrega das
chaves, às suas expensas.</p>
<p>Parágrafo Terceiro. <strong>Cabe ao(à) LOCATÁRIO(A) verificar a voltagem e a capacidade das instalações elétricas antes de ligar seus
equipamentos</strong>, responsabilizando-se por eventuais danos decorrentes de inadequação. Qualquer alteração elétrica depende de autorização
prévia do(a) LOCADOR(A), devendo o imóvel ser devolvido na voltagem original.</p>
<p>Parágrafo Quarto. Nos termos do art. 35 da Lei nº 8.245/1991 e da Súmula 335 do STJ, as benfeitorias úteis ou necessárias somente serão
indenizáveis mediante autorização prévia e expressa do(a) LOCADOR(A), renunciando o(a) LOCATÁRIO(A) ao direito de retenção ou indenização por
obras realizadas sem consentimento. As benfeitorias voluptuárias não serão indenizáveis, podendo ser levantadas ao final da locação, desde que
sem dano à estrutura do imóvel.</p>

<h2>CLÁUSULA 8ª – DA DESTINAÇÃO, SUBLOCAÇÃO E NORMAS DE CONVIVÊNCIA</h2>
<p>O imóvel destina-se exclusivamente para fins residenciais do(a) LOCATÁRIO(A) e de seus familiares, obrigando-se a respeitar integralmente
a Convenção de Condomínio e o Regimento Interno, quando aplicáveis, respondendo por quaisquer multas decorrentes de seu descumprimento.</p>
<p>Parágrafo Único. É expressamente vedado sublocar, ceder, emprestar ou transferir este contrato, no todo ou em parte, sem prévia autorização
por escrito do(a) LOCADOR(A), sob pena de rescisão imediata por infração contratual grave.</p>

<h2>CLÁUSULA 9ª – DO DIREITO DE PREFERÊNCIA</h2>
<p>No caso de venda, promessa de venda, cessão ou dação em pagamento do imóvel, o(a) LOCATÁRIO(A) terá direito de preferência para adquiri-lo
em igualdade de condições com terceiros, devendo manifestar-se formalmente no prazo de 30 (trinta) dias a contar da notificação, sob pena de
caducidade do direito (art. 27 e seguintes da Lei nº 8.245/91).</p>

<h2>CLÁUSULA 10ª – DAS INFRAÇÕES GRAVES</h2>
<p>A violação, adulteração ou fraude em medidores de energia elétrica ou água constitui infração contratual gravíssima, sujeitando o(a)
LOCATÁRIO(A) à rescisão imediata do contrato, além da integral responsabilização civil, administrativa (multas das concessionárias) e penal cabível.</p>

<h2>CLÁUSULA 11ª – DA RESCISÃO CONTRATUAL E MULTA</h2>
<p>O presente contrato poderá ser rescindido nas hipóteses previstas na Lei nº 8.245/1991, em especial:</p>
<p>a) por mútuo acordo entre as partes;</p>
<p>b) em decorrência de prática de infração legal ou contratual;</p>
<p>c) em decorrência da falta de pagamento do aluguel ou dos demais encargos;</p>
<p>d) para realização de reparos urgentes determinados pelo Poder Público que não possam ser executados com a permanência do(a) LOCATÁRIO(A) no imóvel.</p>
<p>Parágrafo Único. Caso o(a) LOCATÁRIO(A) devolva o imóvel antes do término do prazo determinado previsto na Cláusula 2ª, pagará multa
compensatória equivalente a ${qtdExtenso(c.multa_rescisao_meses)} ${Number(c.multa_rescisao_meses) === 1 ? 'mês' : 'meses'} de aluguel vigente à época, calculada proporcionalmente
ao período restante para o cumprimento do contrato, nos termos do art. 4º, parágrafo único, da Lei nº 8.245/1991, ficando dispensado da multa
caso a devolução decorra de transferência pelo empregador para outra localidade, mediante comprovação e aviso prévio de 30 (trinta) dias.</p>

<h2>CLÁUSULA 12ª – DO FORO</h2>
<p>As partes elegem o Foro da Comarca de ${esc(cidade)} para dirimir quaisquer dúvidas ou litígios oriundos deste contrato, renunciando a
qualquer outro, por mais privilegiado que seja.</p>
${c.observacoes ? `<h2>DISPOSIÇÕES ESPECIAIS</h2><p>${esc(c.observacoes)}</p>` : ''}
<p>E, por estarem justos e contratados, assinam o presente instrumento em 2 (duas) vias de igual teor e forma, na presença das 2 (duas)
testemunhas abaixo identificadas.</p>
<p style="margin-top:24px">${esc(cidade)}, ${dataAssinatura}.</p>

${assinatura('LOCADOR(A)', c.locador_nome, c.locador_cpf)}
${assinatura('LOCATÁRIO(A)', c.locatario_nome, c.locatario_cpf)}
${assinatura('CORRETORA', corretora.nome ? String(corretora.nome).toUpperCase() : '', corretora.cpf)}
${assinatura('TESTEMUNHA 1', '', '')}
${assinatura('TESTEMUNHA 2', '', '')}
</body></html>`;
    }
    return { htmlContrato, reaisExtenso, inteiroExtenso };
});
