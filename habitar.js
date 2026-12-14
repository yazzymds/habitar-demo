// habitar. — menu lateral, estilo e funções comuns de todas as telas
(function () {
    const estilo = document.createElement('style');
    estilo.textContent = `
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #f7f5f0; color: #1b2d2a; }
        .sidebar { width: 260px; position: fixed; top: 0; bottom: 0; left: 0; overflow-y: auto; background: #132a26; color: #fff; padding: 1.5rem; z-index: 1000; }
        .sidebar a { display: flex; align-items: center; gap: 12px; color: #a3b8b4; text-decoration: none; padding: 0.75rem 1rem; border-radius: 8px; font-weight: 500; margin-bottom: 0.3rem; transition: all 0.2s; }
        .sidebar a:hover, .sidebar a.active { background: #1b4332; color: #fff; }
        .main-content { margin-left: 260px; padding: 2.5rem; }
        .card-custom { background: #ffffff; border: 1px solid #e2ded4; border-radius: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); }
        .btn-habitar { background: #1b4332; color: white; font-weight: 600; border-radius: 8px; }
        .btn-habitar:hover { background: #132a26; color: white; }
        .grupo-dia { background: #eef3f1; font-weight: 700; color: #1b4332; }
        .hb-janela-fundo { position: fixed; inset: 0; background: rgba(15,30,25,.45); display: flex; align-items: center; justify-content: center; padding: 1rem; z-index: 2000; opacity: 0; transition: opacity .15s; }
        .hb-janela-fundo.aberta { opacity: 1; }
        .hb-janela { background: #fff; border-radius: 16px; padding: 1.5rem; width: 100%; max-width: 440px; box-shadow: 0 20px 50px rgba(0,0,0,.2); transform: translateY(8px); transition: transform .15s; }
        .hb-janela-fundo.aberta .hb-janela { transform: none; }
        .hb-janela-icone { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.35rem; flex-shrink: 0; }
        .abas-dias { display: flex; flex-wrap: wrap; gap: .4rem; margin-bottom: 1rem; }
        .aba-dia { border: 1px solid #cfd8d3; background: #fff; color: #1b4332; border-radius: 8px; padding: .35rem .8rem; font-weight: 600; font-size: .9rem; }
        .aba-dia:hover { background: #eef3f1; }
        .aba-dia.ativa { background: #1b4332; border-color: #1b4332; color: #fff; }
        .aba-dia .qtd { display: inline-block; min-width: 1.4em; margin-left: .3rem; padding: 0 .35em; border-radius: 1em; background: #eef3f1; color: #1b4332; font-size: .75rem; }
        .aba-dia.ativa .qtd { background: rgba(255,255,255,.2); color: #fff; }
        .kpi small { font-weight: 600; } .kpi h3 { font-weight: 700; margin: .25rem 0 0; }
        .topo-movel, .fundo-menu { display: none; }
        /* Celular e tablet: menu escondido que abre pelo botão */
        @media (max-width: 991.98px) {
            .sidebar { transform: translateX(-100%); transition: transform .25s ease; height: 100vh; width: 270px !important; z-index: 1050 !important; }
            body.menu-aberto .sidebar { transform: none; box-shadow: 0 0 40px rgba(0,0,0,.35); }
            body.menu-aberto { overflow: hidden; }
            .fundo-menu { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 1040; }
            body.menu-aberto .fundo-menu { display: block; }
            .topo-movel { display: flex; align-items: center; gap: 12px; position: fixed; top: 0; left: 0; right: 0; height: 56px; padding: 0 12px;
                background: #132a26; color: #fff; z-index: 1030; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
            .topo-movel button { background: none; border: 0; color: #fff; font-size: 1.6rem; line-height: 1; padding: 4px 8px; }
            .topo-movel strong { font-size: 1.15rem; }
            .main-content { margin-left: 0 !important; padding: 72px 14px 24px !important; }
            .main-content h1, .main-content h2 { font-size: 1.45rem; }
            .main-content > div:first-child, .main-content > header { flex-wrap: wrap; gap: .75rem; }
            .main-content > div:first-child > div.d-flex { flex-wrap: wrap; }
            .card-custom { overflow-x: auto; }
            .card-custom .table { min-width: 680px; }
            .card-custom.p-4 { padding: 1rem !important; }
            .nav-pills { flex-wrap: nowrap; overflow-x: auto; white-space: nowrap; }
            .modal-dialog { margin: .5rem; }
        }
        @media print { .sidebar, .topo-movel, .fundo-menu, .d-print-none { display: none !important; } .main-content { margin-left: 0; padding: 0; } .card-custom { border: 0; box-shadow: none; } }
    `;
    document.head.appendChild(estilo);

    const itens = [
        ['dashboard', 'bi-grid-1x2', 'Visão geral'],
        ['imoveis', 'bi-houses', 'Imóveis'],
        ['locadores', 'bi-people', 'Pessoas'],
        ['contratos', 'bi-file-earmark-text', 'Contratos e cobranças'],
        ['inadimplencia', 'bi-exclamation-octagon', 'Inadimplência'],
        ['prestacao', 'bi-file-spreadsheet', 'Prestação de contas'],
        ['caixa', 'bi-cash-stack', 'Caixa do escritório'],
        ['gastos', 'bi-wallet2', 'Despesas'],
        ['modelos', 'bi-pencil-square', 'Modelos de contrato e e-mail'],
        ['usuarios', 'bi-person-gear', 'Usuários']
    ];
    function montarMenu() {
        const menu = document.getElementById('menu');
        if (!menu) return;
        const ativo = menu.dataset.ativo;
        menu.innerHTML = `
            <div class="mb-4 pb-3 border-bottom border-secondary border-opacity-25">
                <h5 class="fw-bold mb-0 text-white">Edina Silva</h5>
                <small class="text-white-50">ESCRITÓRIO IMOBILIÁRIO</small>
            </div>
            <nav>${itens.map(([p, ic, t]) => `<a href="${p}.html" class="${p === ativo ? 'active' : ''}"><i class="bi ${ic}"></i> ${t}</a>`).join('')}</nav>
            <div class="border-top border-secondary border-opacity-25 pt-3 mt-3">
                <small class="text-white-50 d-block px-3 mb-1" id="nomeUsuario"></small>
                <a href="#" onclick="H.sair(); return false;"><i class="bi bi-box-arrow-left"></i> Sair</a>
            </div>`;
        // Barra de cima com o botão do menu (só aparece no celular)
        if (!document.querySelector('.topo-movel')) {
            const topo = document.createElement('div');
            topo.className = 'topo-movel';
            topo.innerHTML = '<button type="button" aria-label="Abrir menu"><i class="bi bi-list"></i></button><strong>Edina Silva</strong>';
            const fundo = document.createElement('div');
            fundo.className = 'fundo-menu';
            document.body.prepend(fundo);
            document.body.prepend(topo);
            topo.querySelector('button').addEventListener('click', () => document.body.classList.add('menu-aberto'));
            fundo.addEventListener('click', () => document.body.classList.remove('menu-aberto'));
            menu.addEventListener('click', (e) => { if (e.target.closest('a')) document.body.classList.remove('menu-aberto'); });
        }
        fetch(API + '/api/eu').then(r => r.ok ? r.json() : null).then(u => {
            if (u) document.getElementById('nomeUsuario').textContent = 'Olá, ' + u.nome;
        }).catch(() => {});
    }
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', montarMenu) : montarMenu();

    // Mesmo endereço do site, a não ser que a página tenha sido aberta pelo arquivo ou por outro servidor local
    const local = ['localhost', '127.0.0.1'].includes(location.hostname);
    const mesmoServidor = location.protocol.startsWith('http') && (!local || location.port === (window.HABITAR_PORTA || '3000'));
    const API = mesmoServidor ? '' : 'http://localhost:3000';

    window.H = {
        API,
        esc: (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
        moeda: (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        dataBR: (d) => d ? String(d).slice(0, 10).split('-').reverse().join('/') : '---',
        mesAtual: () => new Date().toLocaleDateString('sv-SE').slice(0, 7),
        nomeMes: (c) => { const [a, m] = c.split('-'); return new Date(a, m - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); },
        async api(rota, opcoes = {}) {
            const res = await fetch(API + rota, { headers: { 'Content-Type': 'application/json' }, ...opcoes });
            if (res.status === 401) { location.href = 'login.html'; throw new Error('Faça login para continuar.'); }
            const dados = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(dados.erro || 'Erro no servidor');
            return dados;
        },
        // Data e hora do banco (ex: 2026-12-14T15:04:00) em 14/12/2026 às 11:04
        // Abre o WhatsApp com a mesma mensagem do e-mail (modelo editável)
        async whatsapp(chave, filtro) {
            let r;
            try { r = await window.H.api(`/api/whatsapp/${chave}?` + new URLSearchParams(filtro)); }
            catch (e) { return window.H.aviso(e.message); }
            let fone = String(r.telefone || '').replace(/\D/g, '');
            if (fone.length < 10) return window.H.aviso(`${r.nome || 'O locatário'} não tem celular com DDD cadastrado. Coloque o número em Pessoas e tente de novo.`);
            if (!fone.startsWith('55') || fone.length <= 11) fone = '55' + fone;
            window.open(`https://wa.me/${fone}?text=${encodeURIComponent(r.texto)}`, '_blank');
        },
        dataHoraBR(d) {
            if (!d) return '---';
            const t = new Date(String(d).includes('T') || String(d).includes('Z') ? d : String(d).replace(' ', 'T'));
            if (isNaN(t)) return String(d);
            return t.toLocaleDateString('pt-BR') + ' às ' + t.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        },
        // Mostra "Última alteração: Fulana em 14/12/2026 às 11:04 · ver histórico" dentro de um elemento
        async ultimaAlteracao(el, filtro) {
            if (typeof el === 'string') el = document.getElementById(el);
            if (!el) return;
            el.innerHTML = '';
            if (!filtro) return;
            const qs = new URLSearchParams({ ...filtro, limite: 1 }).toString();
            const lista = await window.H.api('/api/historico?' + qs).catch(() => []);
            const h = lista[0];
            const esc = window.H.esc;
            el.innerHTML = h
                ? `<i class="bi bi-clock-history me-1"></i>Última alteração: <strong>${esc(h.usuario_nome || 'Sistema')}</strong> em ${window.H.dataHoraBR(h.quando)} · <a href="${filtro.contrato ? 'contratos.html#cardHistorico' : 'historico.html?' + new URLSearchParams(filtro)}" target="_blank">ver histórico</a>`
                : '<i class="bi bi-clock-history me-1"></i>Nenhuma alteração registrada ainda.';
        },
        async sair() {
            await fetch(API + '/api/logout', { method: 'POST' }).catch(() => {});
            location.href = 'login.html';
        },
        // Janelas bonitas no lugar de alert/confirm/prompt do navegador
        janela({ titulo, mensagem, icone, cor, botaoOk = 'OK', botaoCancelar = null, campo = null }) {
            return new Promise(resolver => {
                const esc = window.H.esc;
                const fundo = document.createElement('div');
                fundo.className = 'hb-janela-fundo';
                fundo.innerHTML = `<div class="hb-janela" role="dialog" aria-modal="true">
                    <div class="d-flex gap-3 align-items-start">
                        <div class="hb-janela-icone" style="background:${cor}1a;color:${cor}"><i class="bi ${icone}"></i></div>
                        <div class="flex-grow-1">
                            <h5 class="fw-bold mb-1">${esc(titulo)}</h5>
                            <div class="text-muted" style="white-space:pre-line">${esc(mensagem)}</div>
                            ${campo ? `<div class="input-group mt-3">${campo.prefixo ? `<span class="input-group-text">${esc(campo.prefixo)}</span>` : ''}<input class="form-control fw-semibold" value="${esc(campo.valor ?? '')}" placeholder="${esc(campo.placeholder || '')}" inputmode="${campo.inputmode || 'text'}">${campo.sufixo ? `<span class="input-group-text">${esc(campo.sufixo)}</span>` : ''}</div>` : ''}
                        </div>
                    </div>
                    <div class="d-flex justify-content-end gap-2 mt-4">
                        ${botaoCancelar ? `<button type="button" class="btn btn-light px-3" data-r="nao">${esc(botaoCancelar)}</button>` : ''}
                        <button type="button" class="btn px-4 fw-semibold text-white" style="background:${cor}" data-r="sim">${esc(botaoOk)}</button>
                    </div></div>`;
                document.body.appendChild(fundo);
                const input = fundo.querySelector('input');
                const fechar = (ok) => {
                    document.removeEventListener('keydown', tecla, true);
                    fundo.classList.remove('aberta');
                    setTimeout(() => fundo.remove(), 150);
                    resolver(campo ? (ok ? input.value : null) : ok);
                };
                const tecla = (e) => {
                    if (e.key === 'Escape') { e.preventDefault(); fechar(false); }
                    if (e.key === 'Enter') { e.preventDefault(); fechar(true); }
                };
                document.addEventListener('keydown', tecla, true);
                fundo.querySelector('[data-r=sim]').onclick = () => fechar(true);
                const nao = fundo.querySelector('[data-r=nao]'); if (nao) nao.onclick = () => fechar(false);
                fundo.onclick = (e) => { if (e.target === fundo) fechar(false); };
                requestAnimationFrame(() => fundo.classList.add('aberta'));
                setTimeout(() => (input ? (input.focus(), input.select()) : fundo.querySelector('[data-r=sim]').focus()), 60);
            });
        },
        aviso(mensagem, titulo) {
            const m = String(mensagem ?? '');
            const erro = /erro|inválid|não |falt|problema|precisa|escolha|digite/i.test(m) && !/!$/.test(m.split('\n')[0]);
            return window.H.janela(erro
                ? { titulo: titulo || 'Atenção', mensagem: m, icone: 'bi-exclamation-triangle', cor: '#b02a37' }
                : { titulo: titulo || 'Pronto!', mensagem: m, icone: 'bi-check-circle', cor: '#1b4332' });
        },
        confirmar(mensagem, opcoes = {}) {
            const perigo = opcoes.perigo ?? /apagar|remover|cancelar|encerrar|desfazer|excluir/i.test(mensagem);
            return window.H.janela({
                titulo: opcoes.titulo || 'Confirmar', mensagem, botaoCancelar: 'Voltar',
                botaoOk: opcoes.botao || (perigo ? 'Sim, continuar' : 'Confirmar'),
                icone: perigo ? 'bi-exclamation-octagon' : 'bi-question-circle', cor: perigo ? '#b02a37' : '#1b4332'
            });
        },
        perguntar(mensagem, valor = '', opcoes = {}) {
            return window.H.janela({
                titulo: opcoes.titulo || 'Informe', mensagem, botaoCancelar: 'Cancelar', botaoOk: opcoes.botao || 'Continuar',
                icone: opcoes.icone || 'bi-pencil-square', cor: '#1b4332',
                campo: { valor, prefixo: opcoes.prefixo, sufixo: opcoes.sufixo, inputmode: opcoes.inputmode }
            });
        },
        // Abas tipo "planilhas separadas": [{chave, rotulo, qtd}]; a primeira costuma ser "Todos"
        abasDias(el, abas, atual, aoEscolher) {
            if (!el) return;
            const esc = window.H.esc;
            el.innerHTML = abas.map(a => `<button type="button" class="aba-dia ${String(a.chave) === String(atual) ? 'ativa' : ''}" data-k="${esc(a.chave)}">${esc(a.rotulo)}<span class="qtd">${a.qtd}</span></button>`).join('');
            el.querySelectorAll('button').forEach(b => b.onclick = () => aoEscolher(b.dataset.k));
        },
        // Diminui a foto antes de enviar (celular tira fotos enormes)
        async reduzirFoto(arquivo, maximo = 1280, qualidade = 0.85) {
            const dataUrl = await window.H.lerArquivo(arquivo);
            const img = new Image();
            await new Promise((ok, falha) => { img.onload = ok; img.onerror = falha; img.src = dataUrl; });
            const escala = Math.min(1, maximo / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * escala); canvas.height = Math.round(img.height * escala);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL('image/jpeg', qualidade);
        },
        lerArquivo: (arquivo) => new Promise((ok, falha) => {
            const r = new FileReader();
            r.onload = () => ok(r.result);
            r.onerror = falha;
            r.readAsDataURL(arquivo);
        })
    };
    window.alert = (m) => { window.H.aviso(m); };
})();
