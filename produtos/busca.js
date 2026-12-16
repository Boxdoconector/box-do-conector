/* Box do Conector — filtro do catálogo de peças.
   Os cards já vêm prontos no HTML (bom pro Google); aqui só mostramos/escondemos.
   Busca pelo código Amphenol ou Deutsch, com ou sem hífen.
   Mostra POR_PAGINA peças por vez, com paginação (?pagina=2 no endereço). */
(function () {
  'use strict';

  var POR_PAGINA = 20;
  var form = document.getElementById('formBusca');
  var campo = document.getElementById('q');
  var filtros = document.getElementById('filtros');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.cards .card-prod'));
  var contador = document.getElementById('contador');
  var semResultado = document.getElementById('semResultado');
  var qtdFiltros = document.getElementById('qtdFiltros');
  var paginacao = document.getElementById('paginacao');
  var topoResultado = document.querySelector('.resultado-topo');
  var GRUPOS = ['linha', 'tipo', 'vias', 'cor'];
  var pagina = 1;

  function normalizar(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '');
  }

  function marcados(grupo) {
    return Array.prototype.slice.call(filtros.querySelectorAll('input[name="' + grupo + '"]:checked'))
      .map(function (i) { return i.value; });
  }

  // Números de página a mostrar: 1 … 4 5 6 … 20
  function numeros(atual, total) {
    var r = [];
    for (var n = 1; n <= total; n++) {
      if (n === 1 || n === total || Math.abs(n - atual) <= 1) r.push(n);
      else if (r[r.length - 1] !== '…') r.push('…');
    }
    return r;
  }

  function desenharPaginacao(total) {
    if (!paginacao) return;
    if (total <= 1) { paginacao.hidden = true; paginacao.innerHTML = ''; return; }
    var h = '<button type="button" class="pag-seta" data-pagina="' + (pagina - 1) + '"' + (pagina === 1 ? ' disabled' : '') + '>‹ Anterior</button>';
    numeros(pagina, total).forEach(function (n) {
      h += n === '…' ? '<span class="pag-reticencias">…</span>'
        : '<button type="button" class="pag-num" data-pagina="' + n + '"' + (n === pagina ? ' aria-current="page"' : '') + ' aria-label="Página ' + n + '">' + n + '</button>';
    });
    h += '<button type="button" class="pag-seta" data-pagina="' + (pagina + 1) + '"' + (pagina === total ? ' disabled' : '') + '>Próxima ›</button>';
    paginacao.innerHTML = h;
    paginacao.hidden = false;
  }

  function aplicar(atualizarUrl) {
    var termos = normalizar(campo.value).split(/\s+/).filter(Boolean);
    var sel = {};
    var totalFiltros = 0;
    GRUPOS.forEach(function (g) { sel[g] = marcados(g); totalFiltros += sel[g].length; });

    var achados = cards.filter(function (c) {
      var texto = c.dataset.busca;
      return termos.every(function (t) { return texto.indexOf(t) >= 0; }) &&
        GRUPOS.every(function (g) {
          // uma peça pode ter mais de um valor (ex.: ferramenta das linhas "AT ATM ATP")
          return !sel[g].length || (c.dataset[g] || '').split(' ').some(function (v) { return sel[g].indexOf(v) >= 0; });
        });
    });

    var totalPaginas = Math.max(1, Math.ceil(achados.length / POR_PAGINA));
    if (pagina > totalPaginas) pagina = totalPaginas;
    if (pagina < 1) pagina = 1;
    var ini = (pagina - 1) * POR_PAGINA, fim = ini + POR_PAGINA;
    var visiveis = {};
    achados.slice(ini, fim).forEach(function (c) { visiveis[c.getAttribute('href')] = true; });
    cards.forEach(function (c) { c.hidden = !visiveis[c.getAttribute('href')]; });

    var n = achados.length;
    contador.textContent = (n === 1 ? '1 peça' : n + ' peças') +
      (totalPaginas > 1 ? ' · página ' + pagina + ' de ' + totalPaginas : '');
    semResultado.hidden = n > 0;
    qtdFiltros.textContent = totalFiltros;
    qtdFiltros.hidden = totalFiltros === 0;
    desenharPaginacao(totalPaginas);

    if (atualizarUrl) {
      var p = new URLSearchParams();
      if (campo.value.trim()) p.set('q', campo.value.trim());
      GRUPOS.forEach(function (g) { if (sel[g].length) p.set(g, sel[g].join(',')); });
      if (pagina > 1) p.set('pagina', pagina);
      var qs = p.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    }
  }

  // Lê filtros vindos da URL (ex.: ?linha=AT, ?q=DT06-4S ou ?pagina=3)
  var url = new URLSearchParams(location.search);
  if (url.get('q')) campo.value = url.get('q');
  GRUPOS.forEach(function (g) {
    (url.get(g) || '').split(',').filter(Boolean).forEach(function (v) {
      var i = filtros.querySelector('input[name="' + g + '"][value="' + CSS.escape(v) + '"]');
      if (i) i.checked = true;
    });
  });
  pagina = parseInt(url.get('pagina'), 10) || 1;

  // No celular os filtros começam fechados; no computador, abertos
  if (window.matchMedia('(min-width: 1021px)').matches) filtros.open = true;
  filtros.querySelector('summary').addEventListener('click', function (ev) {
    if (window.matchMedia('(min-width: 1021px)').matches) ev.preventDefault();
  });

  // Busca ou filtro novo sempre volta pra página 1
  function novaBusca() { pagina = 1; aplicar(true); }
  form.addEventListener('submit', function (ev) { ev.preventDefault(); novaBusca(); });
  campo.addEventListener('input', novaBusca);
  filtros.addEventListener('change', novaBusca);
  document.getElementById('limpar').addEventListener('click', function () {
    campo.value = '';
    filtros.querySelectorAll('input:checked').forEach(function (i) { i.checked = false; });
    novaBusca();
  });
  document.getElementById('limparBusca').addEventListener('click', function () {
    document.getElementById('limpar').click();
    campo.focus();
  });

  if (paginacao) paginacao.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-pagina]');
    if (!b || b.disabled) return;
    pagina = parseInt(b.dataset.pagina, 10);
    aplicar(true);
    if (topoResultado) topoResultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  aplicar(false);
})();
