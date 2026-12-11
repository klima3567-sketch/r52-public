
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- header: services dropdown + mobile burger ---------- */
  document.querySelectorAll('.hdr-services').forEach(function (wrap) {
    var dd = wrap.querySelector('.hdr-dd');
    wrap.addEventListener('mouseenter', function () { dd.classList.add('open'); });
    wrap.addEventListener('mouseleave', function () { dd.classList.remove('open'); });
  });
  document.querySelectorAll('.hdr-burger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.querySelector('.hdr-mobile-panel');
      if (panel) panel.classList.toggle('open');
    });
  });

  /* ---------- generic exclusive FAQ accordions ---------- */
  document.querySelectorAll('.faq-list').forEach(function (list) {
    var items = list.querySelectorAll('.faq-item');
    items.forEach(function (item) {
      var q = item.querySelector('.faq-q');
      if (!q) return;
      q.addEventListener('click', function () {
        var wasOpen = item.classList.contains('open');
        items.forEach(function (it) {
          it.classList.remove('open');
          var sign = it.querySelector('.faq-sign');
          if (sign) sign.textContent = '+';
        });
        if (!wasOpen) {
          item.classList.add('open');
          var sign = item.querySelector('.faq-sign');
          if (sign) sign.textContent = '\u2212';
        }
      });
    });
  });

  /* ---------- Ceny: independent (non-exclusive) sections ---------- */
  document.querySelectorAll('.c-section-list .c-section-h').forEach(function (h) {
    h.addEventListener('click', function () {
      var sec = h.closest('.c-section');
      sec.classList.toggle('open');
      var sign = h.querySelector('.c-sign');
      if (sign) sign.textContent = sec.classList.contains('open') ? '\u2212' : '+';
    });
  });

  /* ---------- generic tab switchers (home examples / primery) ---------- */
  document.querySelectorAll('.tabset').forEach(function (tabset) {
    var group = tabset.getAttribute('data-tabset');
    var tabs = tabset.querySelectorAll('.tab-btn');
    var panels = document.querySelectorAll('.tab-panel[data-tabset-panel="' + group + '"]');
    function paint(activeTab) {
      tabs.forEach(function (t) {
        var isActive = t === activeTab;
        t.classList.toggle('active', isActive);
        t.style.color = isActive ? '#122236' : '#8894a2';
        t.style.borderBottomColor = isActive ? '#a9713a' : 'transparent';
      });
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var idx = tab.getAttribute('data-tab-index');
        paint(tab);
        panels.forEach(function (p) {
          p.style.display = (p.getAttribute('data-tab-index') === idx) ? 'grid' : 'none';
        });
      });
    });
    var initialActive = tabset.querySelector('.tab-btn.active') || tabs[0];
    if (initialActive) paint(initialActive);
  });

  /* ---------- price calculator ---------- */
  document.querySelectorAll('.price-calc').forEach(function (calc) {
    var DOCS = { pasport:700, prava:700, svid:700, diplom:2100, attestat:1800, spravka:800, doverennost:1200, soglasie:1200, dogovor:900, medzakl:1200, bankvyp:1000, trudovaya:1200, rezume:1400 };
    var CERT = { none:0, stamp:300, not:1100 };
    var URG = { std:1, day:1.5, h2:2 };
    var state = { doc:'pasport', lang:1, cert:'none', urg:'std' };
    var docSel = calc.querySelector('.calc-doc');
    var langSel = calc.querySelector('.calc-lang');
    var certPills = calc.querySelectorAll('.calc-cert-pill');
    var urgPills = calc.querySelectorAll('.calc-urg-pill');
    var totalEl = calc.querySelector('.calc-total');
    var translEl = calc.querySelector('.calc-transl');
    var certEl = calc.querySelector('.calc-cert-out');
    var urgEl = calc.querySelector('.calc-urg-out');
    function round50(n) { return Math.round(n / 50) * 50; }
    function fmt(n) { return n.toLocaleString('ru-RU'); }
    function render() {
      var transl = round50(DOCS[state.doc] * state.lang * URG[state.urg]);
      var certFee = CERT[state.cert];
      var total = transl + certFee;
      totalEl.textContent = 'от ' + fmt(total);
      translEl.textContent = fmt(transl) + ' \u20BD';
      certEl.textContent = state.cert === 'none' ? 'не требуется' : ('+ ' + fmt(certFee) + ' \u20BD');
      urgEl.textContent = state.urg === 'std' ? 'обычный' : (state.urg === 'day' ? '\u00D71,5' : '\u00D72,0');
      certPills.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-cert') === state.cert); });
      urgPills.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-urg') === state.urg); });
    }
    if (docSel) docSel.addEventListener('change', function (e) { state.doc = e.target.value; render(); });
    if (langSel) langSel.addEventListener('change', function (e) { state.lang = parseFloat(e.target.value); render(); });
    certPills.forEach(function (p) { p.addEventListener('click', function () { state.cert = p.getAttribute('data-cert'); render(); }); });
    urgPills.forEach(function (p) { p.addEventListener('click', function () { state.urg = p.getAttribute('data-urg'); render(); }); });
    render();
  });

  /* ---------- project form (demo) ---------- */
  document.querySelectorAll('.project-form').forEach(function (wrap) {
    var drop = wrap.querySelector('.pf-drop');
    var fileLabel = wrap.querySelector('.pf-file-label');
    var form = wrap.querySelector('.pf-form');
    var sent = wrap.querySelector('.pf-sent');
    var submitBtn = wrap.querySelector('.pf-submit');
    if (drop) {
      drop.addEventListener('click', function () {
        fileLabel.textContent = 'документ_на_расчёт.pdf · прикреплён';
      });
    }
    if (submitBtn) {
      submitBtn.addEventListener('click', function (e) {
        e.preventDefault();
        form.classList.add('hide');
        sent.classList.add('show');
      });
    }
  });

});
