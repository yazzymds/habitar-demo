// Laudo de vistoria (entrada ou saída) em HTML para imprimir ou salvar em PDF.
// Usado pelo servidor (require) e pela demonstração (navegador).
(function (raiz) {
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dataBR = (d) => d ? String(d).slice(0, 10).split('-').reverse().join('/') : '---';
    const COR = { 'Novo': '#1b4332', 'Bom': '#2d6a4f', 'Regular': '#b7791f', 'Ruim': '#b02a37' };

    // v: vistoria { tipo, data, responsavel, observacoes, itens: [{ comodo, estado, observacao, fotos: [url] }] }
    // c: contrato completo (imovel_titulo, imovel_endereco, locador_nome, locatario_nome...)
    // entrada: vistoria de entrada do mesmo contrato (para comparar na saída), ou null
    function htmlLaudo(v, c, entrada, prefixoFotos = '') {
        const naEntrada = {};
        (entrada?.itens || []).forEach(i => { naEntrada[String(i.comodo).trim().toLowerCase()] = i; });
        const saida = v.tipo === 'Saída';
        const foto = (u) => `<img src="${esc(prefixoFotos + u)}" style="width:160px;height:120px;object-fit:cover;border-radius:6px;margin:4px 6px 0 0;border:1px solid #ddd">`;
        const selo = (e) => e ? `<span style="display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:bold;color:#fff;background:${COR[e] || '#666'}">${esc(e)}</span>` : '';
        const itens = (v.itens || []).map(i => {
            const ant = naEntrada[String(i.comodo).trim().toLowerCase()];
            const piorou = saida && ant && ['Novo', 'Bom', 'Regular', 'Ruim'].indexOf(i.estado) > ['Novo', 'Bom', 'Regular', 'Ruim'].indexOf(ant.estado);
            return `<div style="border:1px solid ${piorou ? '#b02a37' : '#e2ded4'};border-radius:10px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid">
  <div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:16px">${esc(i.comodo)}</strong>
  <span>${saida && ant ? `<small style="color:#666">entrada: </small>${selo(ant.estado)} <small style="color:#666">→ saída: </small>` : ''}${selo(i.estado)}</span></div>
  ${piorou ? '<div style="color:#b02a37;font-size:13px;margin-top:4px"><strong>Atenção:</strong> estado pior que na entrada.</div>' : ''}
  ${i.observacao ? `<p style="margin:8px 0 0;white-space:pre-line">${esc(i.observacao)}</p>` : ''}
  ${saida && ant?.observacao ? `<p style="margin:6px 0 0;font-size:13px;color:#666">Na entrada: ${esc(ant.observacao)}</p>` : ''}
  ${(i.fotos || []).length ? `<div style="margin-top:8px">${i.fotos.map(foto).join('')}</div>` : ''}
  ${saida && (ant?.fotos || []).length ? `<div style="margin-top:6px;font-size:12px;color:#666">Fotos da entrada:</div><div>${ant.fotos.map(foto).join('')}</div>` : ''}
</div>`;
        }).join('');
        return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Vistoria de ${esc(String(v.tipo).toLowerCase())} - ${esc(c.imovel_titulo || '')}</title>
<style>body{font-family:Arial,sans-serif;color:#222;max-width:900px;margin:30px auto;padding:0 20px} .aviso{font-size:13px;text-align:center;color:#666} @media print {.aviso,#faixaDemo{display:none}}</style></head><body>
<p class="aviso">Para salvar em PDF ou imprimir, aperte Ctrl+P.</p>
<div style="display:flex;justify-content:space-between;border-bottom:2px solid #1b4332;padding-bottom:12px;margin-bottom:20px">
  <div><div style="font-size:24px;font-weight:bold;color:#1b4332">Edina Silva</div><div style="font-size:12px;color:#666">Escritório Imobiliário · Manaus/AM</div></div>
  <div style="text-align:right"><div style="font-size:18px;font-weight:bold">LAUDO DE VISTORIA DE ${esc(String(v.tipo).toUpperCase())}</div><div style="font-size:13px;color:#666">${dataBR(v.data)}</div></div>
</div>
<p><strong>Imóvel:</strong> ${esc(c.imovel_titulo || '')} · ${esc(c.imovel_endereco || '')}<br>
<strong>Locador(a):</strong> ${esc(c.locador_nome || '---')}<br>
<strong>Locatário(a):</strong> ${esc(c.locatario_nome || '---')}<br>
<strong>Vistoriador(a):</strong> ${esc(v.responsavel || '---')}</p>
${saida ? `<p style="font-size:13px;color:#666">${entrada ? `Comparado com a vistoria de entrada de ${dataBR(entrada.data)}.` : 'Não há vistoria de entrada cadastrada para comparar.'}</p>` : ''}
${v.observacoes ? `<p style="background:#f5f3ee;border-radius:8px;padding:10px 14px;white-space:pre-line"><strong>Observações gerais:</strong> ${esc(v.observacoes)}</p>` : ''}
${itens || '<p>Nenhum cômodo registrado.</p>'}
<p style="font-size:13px;color:#444;margin-top:24px">As partes declaram que conferiram o imóvel e concordam com o estado descrito neste laudo.</p>
<div style="display:flex;justify-content:space-around;margin-top:60px;text-align:center;font-size:13px">
  <div><div style="border-top:1px solid #222;min-width:220px;padding-top:6px">${esc(c.locatario_nome || 'Locatário(a)')}</div>Locatário(a)</div>
  <div><div style="border-top:1px solid #222;min-width:220px;padding-top:6px">Escritório Imobiliário Edina Silva</div>Imobiliária</div>
</div>
<p style="font-size:12px;color:#888;margin-top:40px">Manaus/AM, ${dataBR(v.data)}.</p>
</body></html>`;
    }

    if (typeof module !== 'undefined' && module.exports) module.exports = { htmlLaudo };
    else raiz.htmlLaudo = htmlLaudo;
})(typeof window !== 'undefined' ? window : globalThis);
