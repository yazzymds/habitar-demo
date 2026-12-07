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
        .kpi small { font-weight: 600; } .kpi h3 { font-weight: 700; margin: .25rem 0 0; }
        @media print { .sidebar, .d-print-none { display: none !important; } .main-content { margin-left: 0; padding: 0; } .card-custom { border: 0; box-shadow: none; } }
    `;
    document.head.appendChild(estilo);

    const itens = [
        ['dashboard', 'bi-grid-1x2', 'Visão geral'],
        ['imoveis', 'bi-houses', 'Imóveis'],
        ['locadores', 'bi-people', 'Pessoas'],
        ['contratos', 'bi-file-earmark-text', 'Contratos e cobranças'],
        ['prestacao', 'bi-file-spreadsheet', 'Prestação de contas'],
        ['caixa', 'bi-cash-stack', 'Caixa do escritório'],
        ['gastos', 'bi-wallet2', 'Despesas']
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
        lerArquivo: (arquivo) => new Promise((ok, falha) => {
            const r = new FileReader();
            r.onload = () => ok(r.result);
            r.onerror = falha;
            r.readAsDataURL(arquivo);
        })
    };
})();
