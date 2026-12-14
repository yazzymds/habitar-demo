// habitar. — modelos editáveis (contrato e e-mails) e regras do histórico de alterações.
// Usado pelo servidor e pelas telas (e pela demonstração).
(function (raiz, fabrica) {
    if (typeof module === 'object' && module.exports) module.exports = fabrica();
    else raiz.Modelos = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {

    // ---------- campos que podem ser usados em cada modelo ----------
    const CAMPOS_CONTRATO = [
        ['numero_contrato', 'Número do contrato'],
        ['locador_qualificacao', 'Locador: nome e todos os dados (RG, CPF, endereço...)'],
        ['locador_nome', 'Locador: nome'], ['locador_cpf', 'Locador: CPF'],
        ['locatario_qualificacao', 'Locatário: nome e todos os dados'],
        ['locatario_nome', 'Locatário: nome'], ['locatario_cpf', 'Locatário: CPF'],
        ['corretora_qualificacao', 'Corretora: nome, RG e CPF'],
        ['corretora_nome', 'Corretora: nome'], ['corretora_cpf', 'Corretora: CPF'], ['corretora_endereco', 'Corretora: endereço profissional'],
        ['imovel_endereco', 'Imóvel: endereço, cidade e CEP'],
        ['matricula_energia', 'UC de energia'], ['matricula_agua', 'Matrícula da água'], ['inscricao_iptu', 'Inscrição do IPTU'],
        ['prazo_meses', 'Prazo em meses (com extenso)'], ['data_inicio', 'Data de início'], ['data_fim', 'Data de término'],
        ['aluguel', 'Valor do aluguel (com extenso)'], ['dia_vencimento', 'Dia do vencimento'], ['forma_pagamento', 'Forma de pagamento'],
        ['indice_reajuste', 'Índice de reajuste'],
        ['caucao', 'Valor da caução (com extenso)'], ['caucao_meses', 'Caução em meses de aluguel'],
        ['prazo_caucao_dias', 'Prazo para devolver a caução (dias)'],
        ['multa_rescisao', 'Multa por sair antes (ex: 3 (três) meses)'],
        ['cidade', 'Cidade/UF (foro)'], ['data_assinatura', 'Data de hoje por extenso'],
        ['observacoes', 'Observações do contrato']
    ];
    const CAMPOS_EMAIL = {
        email_aviso_30d: [['locatario_nome', 'Nome do locatário'], ['imovel_titulo', 'Nome do imóvel'], ['imovel_endereco', 'Endereço do imóvel'],
            ['data_fim', 'Data em que o contrato vence']],
        email_lembrete: [['locatario_nome', 'Nome do locatário'], ['imovel_titulo', 'Nome do imóvel'], ['valor', 'Valor do aluguel'],
            ['vencimento', 'Data de vencimento'], ['botao_pagamento', 'Botão "Pagar agora" (boleto/PIX)'], ['regras_atraso', 'Regra de multa e juros']],
        email_recibo: [['locatario_nome', 'Nome do locatário'], ['imovel_titulo', 'Nome do imóvel'], ['mes', 'Mês do aluguel (MM/AAAA)'],
            ['valor_pago', 'Valor pago'], ['data_pagamento', 'Data do pagamento'], ['recibo', 'O recibo completo']]
    };

    // ---------- textos padrão ----------
    const assinatura = (papel, nome, cpf) => `<p><br></p><p>_________________________________________________<br>${papel}: ${nome}<br>CPF nº ${cpf}</p>`;
    const autorizacao = (empresa) => `<p>O LOCATÁRIO (A) e o LOCADOR (A) autorizam à senhora: {{corretora_qualificacao}}, para representar junto a ${empresa}, podendo requerer serviços, prestar informações, firmar compromisso, confessar dívidas, fazer parcelamento de débitos, solicitar transferência de titularidade, retirada ou troca de contador, assim como os demais atos necessários para a regularização da unidade consumidora em nome do LOCATÁRIO (A).</p>`;

    const CONTRATO_PADRAO = `<h1 style="text-align: center;">CONTRATO DE LOCAÇÃO RESIDENCIAL</h1>
<p><strong>LOCADOR(A)</strong>: {{locador_qualificacao}}.</p>
<p><strong>LOCATÁRIO(A)</strong>: {{locatario_qualificacao}}.</p>
<p><strong>CORRETORA RESPONSÁVEL</strong>: {{corretora_qualificacao}}, residente e domiciliada nesta cidade, com endereço profissional na {{corretora_endereco}}.</p>
<p>As partes acima qualificadas celebram o presente <strong>CONTRATO DE LOCAÇÃO RESIDENCIAL</strong>, mediante as cláusulas e condições seguintes:</p>
<h2>CLÁUSULA 1ª – DO OBJETO</h2>
<p>O(A) LOCADOR(A) dá em locação ao(à) LOCATÁRIO(A) o imóvel residencial situado na {{imovel_endereco}}.</p>
<ul><li>Código único / UC Energia: {{matricula_energia}}</li><li>Matrícula Água: {{matricula_agua}}</li><li>Inscrição Imobiliária (IPTU): {{inscricao_iptu}}</li></ul>
<h2>CLÁUSULA 2ª – DO PRAZO DE VIGÊNCIA</h2>
<p>A locação terá o prazo determinado de {{prazo_meses}} meses, com início em {{data_inicio}} e término em {{data_fim}}, data em que o(a) LOCATÁRIO(A) se obriga a restituir o imóvel completamente desocupado e nas mesmas condições em que o recebeu, independentemente de notificação judicial ou extrajudicial, salvo renovação expressa por escrito.</p>
<p>Parágrafo Único. Caso o(a) LOCATÁRIO(A) tenha interesse na renovação do contrato, deverá comunicar o(a) LOCADOR(A) por escrito com antecedência mínima de 30 (trinta) dias do término da vigência.</p>
<h2>CLÁUSULA 3ª – DO VALOR, FORMA DE PAGAMENTO, REAJUSTE E MORA</h2>
<p>O aluguel mensal é fixado em {{aluguel}}, com vencimento todo dia {{dia_vencimento}} de cada mês, devendo ser pago mediante {{forma_pagamento}}.</p>
<p>Parágrafo Primeiro. O valor do aluguel será reajustado anualmente, a cada 12 (doze) meses de vigência, pela variação acumulada do {{indice_reajuste}}, ou outro índice oficial que venha a substituí-lo, não se aplicando variação negativa.</p>
<p>Parágrafo Segundo. Após a data de vencimento, o(a) LOCATÁRIO(A) terá tolerância de 3 (três) dias corridos para pagamento sem acréscimos. Ultrapassado esse prazo, incidirá multa moratória de 10% (dez por cento) sobre o valor do aluguel, acrescida de juros de mora de 1% (um por cento) ao mês (calculados pro rata die) e atualização monetária em caso de atraso superior a 30 (trinta) dias.</p>
<h2>CLÁUSULA 4ª – DA GARANTIA LOCATÍCIA</h2>
<p>Para garantir o fiel cumprimento de todas as obrigações assumidas neste contrato, o(a) LOCATÁRIO(A) entrega ao(à) LOCADOR(A), na data da assinatura deste instrumento, a título de caução em dinheiro, a importância de {{caucao}}, equivalente a {{caucao_meses}} de aluguel, nos termos dos artigos 37, inciso I, e 38, § 2º, da Lei nº 8.245/1991.</p>
<p>Parágrafo Primeiro. A caução destina-se a garantir o pagamento de eventuais aluguéis e encargos em atraso, multas contratuais e reparos necessários para restituir o imóvel nas condições do Termo de Vistoria Inicial, ressalvado o desgaste natural decorrente do uso normal.</p>
<p>Parágrafo Segundo. A caução não poderá ser utilizada pelo(a) LOCATÁRIO(A) para o pagamento dos últimos meses de aluguel, salvo mediante acordo expresso e por escrito entre as partes.</p>
<p>Parágrafo Terceiro. Encerrada a locação, realizada a vistoria final com a entrega das chaves e constatada a inexistência de débitos ou danos ao imóvel, o(a) LOCADOR(A) restituirá o valor no prazo máximo de {{prazo_caucao_dias}} dias úteis. Havendo pendências, o(a) LOCADOR(A) poderá reter o valor correspondente aos débitos ou reparos comprovados por orçamentos ou notas fiscais, devolvendo o saldo remanescente no mesmo prazo.</p>
<h2>CLÁUSULA 5ª – DOS ENCARGOS, TAXAS E TRIBUTOS</h2>
<p>Além do aluguel, são de responsabilidade exclusiva do(a) LOCATÁRIO(A), a partir da data de entrega das chaves e independentemente da troca de titularidade, o pagamento de:</p>
<p>a) consumo de energia elétrica, água, esgoto e gás;</p>
<p>b) despesas ordinárias de condomínio, quando houver (art. 23, XII, da Lei nº 8.245/91);</p>
<p>c) IPTU e taxas municipais incidentes sobre o imóvel, quando houver.</p>
<p>Parágrafo Único. As despesas extraordinárias de condomínio (art. 22, parágrafo único, da Lei nº 8.245/91) são de responsabilidade exclusiva do(a) LOCADOR(A).</p>
<h2>CLÁUSULA 6ª – DA TRANSFERÊNCIA DE TITULARIDADE</h2>
${autorizacao('Amazonas Energia SA')}
${autorizacao('Empresa Manaus Ambiental')}
<h2>CLÁUSULA 7ª – DA CONSERVAÇÃO, REFORMAS E BENFEITORIAS</h2>
<p>O(A) LOCATÁRIO(A) obriga-se a zelar pela conservação, higiene e segurança do imóvel, devolvendo-o, ao término da locação, nas mesmas condições de limpeza, funcionamento e pintura em que o recebeu, conforme Termo de Vistoria Inicial em anexo.</p>
<p>Parágrafo Primeiro. O(A) LOCATÁRIO(A) terá o prazo de 10 (dez) dias corridos após o recebimento das chaves para comunicar por escrito eventuais vícios ou divergências não apontadas no Termo de Vistoria Inicial.</p>
<p>Parágrafo Segundo. <strong>É vedado alterar a estrutura do imóvel ou a cor original da pintura</strong> sem autorização prévia e por escrito do(a) LOCADOR(A). Caso ocorra alteração não autorizada, o(a) LOCATÁRIO(A) deverá restaurar o imóvel ao padrão original antes da entrega das chaves, às suas expensas.</p>
<p>Parágrafo Terceiro. <strong>Cabe ao(à) LOCATÁRIO(A) verificar a voltagem e a capacidade das instalações elétricas antes de ligar seus equipamentos</strong>, responsabilizando-se por eventuais danos decorrentes de inadequação. Qualquer alteração elétrica depende de autorização prévia do(a) LOCADOR(A), devendo o imóvel ser devolvido na voltagem original.</p>
<p>Parágrafo Quarto. Nos termos do art. 35 da Lei nº 8.245/1991 e da Súmula 335 do STJ, as benfeitorias úteis ou necessárias somente serão indenizáveis mediante autorização prévia e expressa do(a) LOCADOR(A), renunciando o(a) LOCATÁRIO(A) ao direito de retenção ou indenização por obras realizadas sem consentimento. As benfeitorias voluptuárias não serão indenizáveis, podendo ser levantadas ao final da locação, desde que sem dano à estrutura do imóvel.</p>
<h2>CLÁUSULA 8ª – DA DESTINAÇÃO, SUBLOCAÇÃO E NORMAS DE CONVIVÊNCIA</h2>
<p>O imóvel destina-se exclusivamente para fins residenciais do(a) LOCATÁRIO(A) e de seus familiares, obrigando-se a respeitar integralmente a Convenção de Condomínio e o Regimento Interno, quando aplicáveis, respondendo por quaisquer multas decorrentes de seu descumprimento.</p>
<p>Parágrafo Único. É expressamente vedado sublocar, ceder, emprestar ou transferir este contrato, no todo ou em parte, sem prévia autorização por escrito do(a) LOCADOR(A), sob pena de rescisão imediata por infração contratual grave.</p>
<h2>CLÁUSULA 9ª – DO DIREITO DE PREFERÊNCIA</h2>
<p>No caso de venda, promessa de venda, cessão ou dação em pagamento do imóvel, o(a) LOCATÁRIO(A) terá direito de preferência para adquiri-lo em igualdade de condições com terceiros, devendo manifestar-se formalmente no prazo de 30 (trinta) dias a contar da notificação, sob pena de caducidade do direito (art. 27 e seguintes da Lei nº 8.245/91).</p>
<h2>CLÁUSULA 10ª – DAS INFRAÇÕES GRAVES</h2>
<p>A violação, adulteração ou fraude em medidores de energia elétrica ou água constitui infração contratual gravíssima, sujeitando o(a) LOCATÁRIO(A) à rescisão imediata do contrato, além da integral responsabilização civil, administrativa (multas das concessionárias) e penal cabível.</p>
<h2>CLÁUSULA 11ª – DA RESCISÃO CONTRATUAL E MULTA</h2>
<p>O presente contrato poderá ser rescindido nas hipóteses previstas na Lei nº 8.245/1991, em especial:</p>
<p>a) por mútuo acordo entre as partes;</p>
<p>b) em decorrência de prática de infração legal ou contratual;</p>
<p>c) em decorrência da falta de pagamento do aluguel ou dos demais encargos;</p>
<p>d) para realização de reparos urgentes determinados pelo Poder Público que não possam ser executados com a permanência do(a) LOCATÁRIO(A) no imóvel.</p>
<p>Parágrafo Único. Caso o(a) LOCATÁRIO(A) devolva o imóvel antes do término do prazo determinado previsto na Cláusula 2ª, pagará multa compensatória equivalente a {{multa_rescisao}} de aluguel vigente à época, calculada proporcionalmente ao período restante para o cumprimento do contrato, nos termos do art. 4º, parágrafo único, da Lei nº 8.245/1991, ficando dispensado da multa caso a devolução decorra de transferência pelo empregador para outra localidade, mediante comprovação e aviso prévio de 30 (trinta) dias.</p>
<h2>CLÁUSULA 12ª – DO FORO</h2>
<p>As partes elegem o Foro da Comarca de {{cidade}} para dirimir quaisquer dúvidas ou litígios oriundos deste contrato, renunciando a qualquer outro, por mais privilegiado que seja.</p>
<p>{{observacoes}}</p>
<p>E, por estarem justos e contratados, assinam o presente instrumento em 2 (duas) vias de igual teor e forma, na presença das 2 (duas) testemunhas abaixo identificadas.</p>
<p><br></p>
<p>{{cidade}}, {{data_assinatura}}.</p>
${assinatura('LOCADOR(A)', '{{locador_nome}}', '{{locador_cpf}}')}
${assinatura('LOCATÁRIO(A)', '{{locatario_nome}}', '{{locatario_cpf}}')}
${assinatura('CORRETORA', '{{corretora_nome}}', '{{corretora_cpf}}')}
${assinatura('TESTEMUNHA 1', '______________________________', '______________________')}
${assinatura('TESTEMUNHA 2', '______________________________', '______________________')}`;

    const PADRAO = {
        contrato: { titulo: 'Contrato de locação', tipo: 'contrato', conteudo: CONTRATO_PADRAO },
        email_aviso_30d: {
            titulo: 'E-mail: aviso de contrato vencendo', tipo: 'email',
            assunto: 'Aviso: contrato vence em {{data_fim}} - {{imovel_titulo}}',
            conteudo: `<h2>Escritório Imobiliário Edina Silva</h2>
<p>Olá, <strong>{{locatario_nome}}</strong>,</p>
<p>O contrato de locação do imóvel <strong>{{imovel_titulo}}</strong> ({{imovel_endereco}}) vence em <strong>{{data_fim}}</strong>.</p>
<p>Entre em contato conosco para conversarmos sobre a renovação.</p>
<p><br></p><p>Atenciosamente,<br><strong>Escritório Imobiliário Edina Silva - Manaus/AM</strong></p>`
        },
        email_lembrete: {
            titulo: 'E-mail: lembrete antes do vencimento', tipo: 'email',
            assunto: 'Lembrete: aluguel vence em {{vencimento}} - {{imovel_titulo}}',
            conteudo: `<h2>Escritório Imobiliário Edina Silva</h2>
<p>Olá, <strong>{{locatario_nome}}</strong>,</p>
<p>Lembramos que o aluguel do imóvel <strong>{{imovel_titulo}}</strong> no valor de <strong>{{valor}}</strong> vence em <strong>{{vencimento}}</strong>.</p>
<p>{{botao_pagamento}}</p>
<p>{{regras_atraso}}</p>
<p>Se já pagou, desconsidere esta mensagem.</p>
<p><br></p><p>Atenciosamente,<br><strong>Escritório Imobiliário Edina Silva - Manaus/AM</strong></p>`
        },
        email_recibo: {
            titulo: 'E-mail: recibo de aluguel', tipo: 'email',
            assunto: 'Recibo de aluguel {{mes}} - {{imovel_titulo}}',
            conteudo: `<p>Olá, <strong>{{locatario_nome}}</strong>,</p>
<p>Recebemos o pagamento do aluguel de {{mes}} do imóvel <strong>{{imovel_titulo}}</strong>. Segue o seu recibo:</p>
<p>{{recibo}}</p>`
        }
    };
    const camposDe = (chave) => chave === 'contrato' ? CAMPOS_CONTRATO : (CAMPOS_EMAIL[chave] || []);

    // ---------- preencher {{campos}} ----------
    // valores: textos já prontos em HTML (escapados por quem chama).
    // Campo sem dado (null/undefined) vira "vazio" (linha para completar à mão); texto '' some.
    function preencher(texto, valores, vazio = '') {
        return String(texto || '').replace(/\{\{\s*([a-z_0-9]+)\s*\}\}/gi, (_, k) => {
            const v = valores[k];
            return (v === undefined || v === null) ? vazio : String(v);
        })
            // parágrafos que ficaram vazios (ex: observações em branco) somem
            .replace(/<p>\s*<\/p>/g, '');
    }

    // ---------- limpeza do HTML vindo do editor (só formatação simples) ----------
    const TAGS = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'div', 'span', 'blockquote']);
    function limparHtml(html) {
        return String(html || '')
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/<(script|style|iframe|object|embed|template|svg|math|head|title)[\s\S]*?<\/\1\s*>/gi, '')
            .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (tudo, tag, atributos) => {
                tag = tag.toLowerCase();
                if (!TAGS.has(tag)) return '';
                if (tudo.startsWith('</')) return `</${tag}>`;
                const alinhar = /text-align\s*:\s*(left|center|right|justify)/i.exec(atributos);
                return alinhar ? `<${tag} style="text-align: ${alinhar[1].toLowerCase()};">` : `<${tag}>`;
            })
            .slice(0, 300000);
    }

    // ---------- histórico: que alteração cada rota faz ----------
    // [método, caminho, tipo do item, texto]
    const HISTORICO = [
        ['POST', /^\/api\/locadores$/, 'pessoa', 'Cadastrou'],
        ['PUT', /^\/api\/locadores\/(\d+)$/, 'pessoa', 'Editou o cadastro de'],
        ['DELETE', /^\/api\/locadores\/(\d+)$/, 'pessoa', 'Apagou o cadastro de'],
        ['POST', /^\/api\/locadores\/(\d+)\/portal$/, 'pessoa', 'Criou o link da área do locador de'],
        ['POST', /^\/api\/locadores\/(\d+)\/nota-fiscal$/, 'pessoa', 'Emitiu nota fiscal da taxa de administração para'],
        ['POST', /^\/api\/notas-fiscais\/\d+\/cancelar$/, null, 'Cancelou uma nota fiscal'],
        ['DELETE', /^\/api\/locadores\/(\d+)\/portal$/, 'pessoa', 'Desativou o link da área do locador de'],
        ['POST', /^\/api\/imoveis$/, 'imovel', 'Cadastrou o imóvel'],
        ['PUT', /^\/api\/imoveis\/(\d+)$/, 'imovel', 'Editou o imóvel'],
        ['PUT', /^\/api\/imoveis\/(\d+)\/(?:perfil|baixa|repasse)$/, 'imovel', 'Atualizou o imóvel'],
        ['DELETE', /^\/api\/imoveis\/(\d+)$/, 'imovel', 'Apagou o imóvel'],
        ['POST', /^\/api\/imoveis\/(\d+)\/fotos$/, 'imovel', 'Adicionou fotos no imóvel'],
        ['PUT', /^\/api\/imoveis\/(\d+)\/fotos\/\d+\/principal$/, 'imovel', 'Trocou a foto principal do imóvel'],
        ['DELETE', /^\/api\/imoveis\/(\d+)\/fotos\/\d+$/, 'imovel', 'Apagou uma foto do imóvel'],
        ['POST', /^\/api\/contratos$/, 'contrato', 'Criou o'],
        ['PUT', /^\/api\/contratos\/(\d+)$/, 'contrato', 'Editou o'],
        ['PUT', /^\/api\/contratos\/(\d+)\/encerrar$/, 'contrato', 'Encerrou o'],
        ['PUT', /^\/api\/contratos\/(\d+)\/texto$/, 'contrato', 'Editou o texto do'],
        ['DELETE', /^\/api\/contratos\/(\d+)\/texto$/, 'contrato', 'Voltou ao modelo o texto do'],
        ['POST', /^\/api\/contratos\/(\d+)\/aviso-30-dias$/, 'contrato', 'Enviou o aviso de vencimento do'],
        ['POST', /^\/api\/contratos\/(\d+)\/cobrancas$/, 'contrato', 'Gerou cobrança do'],
        ['POST', /^\/api\/contratos\/(\d+)\/reajuste$/, 'contrato', 'Aplicou reajuste no'],
        ['POST', /^\/api\/contratos\/(\d+)\/vistorias$/, 'contrato', 'Fez uma vistoria no'],
        ['PUT', /^\/api\/vistorias\/(\d+)$/, 'vistoria', 'Editou a vistoria do'],
        ['DELETE', /^\/api\/vistorias\/(\d+)$/, 'vistoria', 'Apagou a vistoria do'],
        ['POST', /^\/api\/cobrancas\/gerar-mes$/, null, 'Gerou as cobranças do mês'],
        ['POST', /^\/api\/cobrancas\/sincronizar-asaas$/, null, 'Conferiu os pagamentos no Asaas'],
        ['PUT', /^\/api\/cobrancas\/(\d+)\/baixa$/, 'cobranca', 'Marcou como pago o aluguel'],
        ['PUT', /^\/api\/cobrancas\/(\d+)\/desfazer-baixa$/, 'cobranca', 'Desfez o pagamento do aluguel'],
        ['PUT', /^\/api\/cobrancas\/(\d+)\/cancelar$/, 'cobranca', 'Cancelou a cobrança do aluguel'],
        ['POST', /^\/api\/cobrancas\/(\d+)\/lembrete$/, 'cobranca', 'Enviou lembrete do aluguel'],
        ['POST', /^\/api\/cobrancas\/(\d+)\/recibo\/enviar$/, 'cobranca', 'Enviou o recibo do aluguel'],
        ['PUT', /^\/api\/cobrancas\/(\d+)\/repasse$/, 'cobranca', 'Registrou o repasse do aluguel'],
        ['PUT', /^\/api\/cobrancas\/(\d+)\/repasse\/comprovante$/, 'cobranca', 'Anexou o comprovante de repasse do aluguel'],
        ['POST', /^\/api\/documentos\/[a-z]+\/\d+$/, null, 'Anexou um documento'],
        ['DELETE', /^\/api\/documentos\/\d+$/, null, 'Apagou um documento'],
        ['POST', /^\/api\/descontos$/, null, 'Lançou desconto no repasse'],
        ['DELETE', /^\/api\/descontos\/\d+$/, null, 'Apagou um desconto do repasse'],
        ['POST', /^\/api\/gastos$/, null, 'Lançou despesa do escritório'],
        ['DELETE', /^\/api\/gastos\/\d+$/, null, 'Apagou uma despesa do escritório'],
        ['POST', /^\/api\/usuarios$/, 'usuario', 'Criou o usuário'],
        ['PUT', /^\/api\/usuarios\/(\d+)$/, 'usuario', 'Alterou o usuário'],
        ['PUT', /^\/api\/modelos\/([a-z_0-9]+)$/, 'modelo', 'Editou o modelo'],
        ['DELETE', /^\/api\/modelos\/([a-z_0-9]+)$/, 'modelo', 'Voltou ao texto padrão o modelo']
    ];
    function regraHistorico(metodo, caminho) {
        for (const [m, re, tipo, texto] of HISTORICO) {
            const r = m === metodo && re.exec(caminho);
            if (r) return { tipo, texto, id: r[1] || null };
        }
        return null;
    }
    // Detalhe a partir do que foi enviado (valores, descrições)
    function detalheHistorico(corpo) {
        const b = corpo || {};
        const moeda = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        const partes = [];
        const desc = b.descricao || b.descricao_despesa;
        if (desc) partes.push(`"${String(desc).slice(0, 80)}"`);
        if (Number(b.valor) > 0) partes.push(moeda(b.valor));
        if (Number(b.valor_pago) > 0) partes.push('valor ' + moeda(b.valor_pago));
        if (b.data_pagamento) partes.push('pago em ' + String(b.data_pagamento).slice(0, 10).split('-').reverse().join('/'));
        return partes.join(' · ');
    }


    // ---------- mesma mensagem do e-mail, em texto para o WhatsApp ----------
    // valoresHtml: os mesmos valores do e-mail (já escapados); botao_pagamento e recibo
    // devem vir em texto simples (ex: "Para pagar: https://...").
    function paraWhatsapp(conteudo, valoresHtml) {
        let t = preencher(conteudo, valoresHtml, '');
        t = t.replace(/\r?\n/g, ' ')
             .replace(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi, (_, x) => `*${x.replace(/<[^>]+>/g, '').trim()}*\n\n`)
             .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, (_, __, x) => x.trim() ? `*${x.trim()}*` : '')
             .replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, (_, __, x) => x.trim() ? `_${x.trim()}_` : '')
             .replace(/<li[^>]*>/gi, '• ').replace(/<\/li>/gi, '\n')
             .replace(/<br\s*\/?>/gi, '\n')
             .replace(/<\/(p|div|ul|ol|blockquote)>/gi, '\n\n')
             .replace(/<[^>]+>/g, '')
             .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
             .replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/[ \t]{2,}/g, ' ')
             .replace(/\n{3,}/g, '\n\n');
        return t.trim();
    }

    return { PADRAO, CAMPOS_CONTRATO, CAMPOS_EMAIL, camposDe, preencher, limparHtml, paraWhatsapp, HISTORICO, regraHistorico, detalheHistorico };
});
