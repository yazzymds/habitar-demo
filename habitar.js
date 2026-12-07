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
        ['usuarios', 'bi-person-gear', 'Usuários']
    ];
    function montarMenu() {
        const menu = document.getElementById('menu');
        if (!menu) return;
        const ativo = menu.dataset.ativo;
        menu.innerHTML = `
            <div class="mb-4 pb-3 border-bottom border-secondary border-opacity-25">
                <h5 class="fw-bold mb-0 text-white">habitar.</h5>
                <small class="text-white-50">GESTÃO IMOBILIÁRIA</small>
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
            topo.innerHTML = '<button type="button" aria-label="Abrir menu"><i class="bi bi-list"></i></button><strong>habitar.</strong>';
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
        async sair() {
            await fetch(API + '/api/logout', { method: 'POST' }).catch(() => {});
            location.href = 'login.html';
        },
        // Abas tipo "planilhas separadas": [{chave, rotulo, qtd}]; a primeira costuma ser "Todos"
        abasDias(el, abas, atual, aoEscolher) {
            if (!el) return;
            const esc = window.H.esc;
            el.innerHTML = abas.map(a => `<button type="button" class="aba-dia ${String(a.chave) === String(atual) ? 'ativa' : ''}" data-k="${esc(a.chave)}">${esc(a.rotulo)}<span class="qtd">${a.qtd}</span></button>`).join('');
            el.querySelectorAll('button').forEach(b => b.onclick = () => aoEscolher(b.dataset.k));
        },
        lerArquivo: (arquivo) => new Promise((ok, falha) => {
            const r = new FileReader();
            r.onload = () => ok(r.result);
            r.onerror = falha;
            r.readAsDataURL(arquivo);
        })
    };
})();
