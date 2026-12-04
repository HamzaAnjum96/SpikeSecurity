/* Security terms: the "Find a term" box. It only shows and hides terms already on the page; without
   JavaScript the box stays hidden and every term shows. Typing filters as you go, Enter jumps to the
   first match, Escape clears, and the search is kept in the address (?q=) so a filtered list can be shared. */
(function () {
  'use strict';
  var form = document.querySelector('[data-gl-find]');
  if (!form) return;
  var input = form.elements.q;
  var count = form.querySelector('[data-gl-count]');
  var none = document.querySelector('[data-gl-none]');
  var noneQ = none.querySelector('[data-gl-q]');
  var hits = form.querySelector('[data-gl-hits]');
  var MAX_HITS = 8;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var total = 0;

  // lower case, no apostrophes, punctuation as spaces: "Martyn’s Law" and "martyns law" match
  function norm(s) {
    return String(s).toLowerCase().replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  var groups = [].slice.call(document.querySelectorAll('[data-gl-group]')).map(function (g) {
    var link = document.querySelector('[data-gl-n="' + g.id + '"]');
    return {
      el: g,
      n: link,
      li: link ? link.closest('li') : null,
      terms: [].slice.call(g.querySelectorAll('[data-gl-term]')).map(function (el) {
        total++;
        var name = el.querySelector('.gl-name');
        var titles = [].map.call(el.querySelectorAll('dt'), function (dt) { return dt.textContent; }).join(' ');
        return {
          el: el,
          name: name ? name.textContent : el.id,
          title: ' ' + norm(titles) + ' ',
          text: ' ' + norm(el.textContent + ' ' + (el.getAttribute('data-keys') || '')) + ' '
        };
      })
    };
  });

  var best = [];
  var sayTimer = null;
  var urlTimer = null;
  function run(typed) {
    var q = norm(input.value);
    var words = q ? q.split(' ') : [];
    var shown = 0;
    var found = [];
    groups.forEach(function (g) {
      var n = 0;
      g.terms.forEach(function (t) {
        var on = words.every(function (w) { return t.text.indexOf(w) >= 0; });
        t.el.hidden = !on;
        if (on) { n++; found.push(t); }
      });
      g.el.hidden = n === 0;
      if (g.n) g.n.textContent = n;
      if (g.li) g.li.hidden = n === 0;
      shown += n;
    });
    none.hidden = shown > 0;
    // terms whose own name matches come first ("lockdown" finds Lockdown before a term that mentions it)
    best = found.map(function (t, i) {
      var named = words.every(function (w) { return t.title.indexOf(w) >= 0; });
      return { t: t, rank: named ? 0 : 1, i: i };
    }).sort(function (a, b) { return a.rank - b.rank || a.i - b.i; }).map(function (x) { return x.t; });
    found = best;
    // the matches, named under the box, so a search answers where you type
    hits.textContent = '';
    hits.hidden = !q || !found.length;
    if (q && found.length) {
      found.slice(0, MAX_HITS).forEach(function (t, i) {
        if (i) hits.appendChild(document.createTextNode(i === Math.min(found.length, MAX_HITS) - 1 && found.length <= MAX_HITS ? ' and ' : ', '));
        var a = document.createElement('a');
        a.className = 'link';
        a.href = '#' + t.el.id;
        a.textContent = t.name;
        hits.appendChild(a);
      });
      if (found.length > MAX_HITS) hits.appendChild(document.createTextNode(', and ' + (found.length - MAX_HITS) + ' more below.'));
      else hits.appendChild(document.createTextNode('.'));
    }
    noneQ.textContent = input.value.trim();
    var msg = !q ? total + ' terms.' : shown === 1 ? '1 term matches.' : shown + ' terms match.';
    // while typing, wait for a pause before announcing, so a screen reader is not talked over
    clearTimeout(sayTimer);
    if (typed) sayTimer = setTimeout(function () { count.textContent = msg; }, 450);
    else count.textContent = msg;
    if (typed) {
      clearTimeout(urlTimer);
      urlTimer = setTimeout(function () {
        try {
          var url = new URL(window.location.href);
          if (q) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
          url.hash = '';
          history.replaceState(history.state, '', url.pathname + url.search);
        } catch (e) { /* the address just stays as it was */ }
      }, 600);
    }
  }

  function clear() {
    input.value = '';
    run(true);
  }

  input.addEventListener('input', function () { run(true); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { e.preventDefault(); clear(); }
  });

  // Enter: go to the best match, and let a screen reader read it
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = best.length ? best[0].el : null;
    if (!first || !input.value.trim()) return;
    first.setAttribute('tabindex', '-1');
    first.focus({ preventScroll: true });
    first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  // a link to a term the search has hidden clears the search first, so the link still lands
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !input.value) return;
    var target = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (target && target.closest('[hidden]')) clear();
  });

  // a shared search (?q=) fills the box, unless the address points at one term
  try {
    var shared = new URL(window.location.href).searchParams.get('q');
    if (shared && !window.location.hash) input.value = shared;
  } catch (e) { /* no shared search */ }
  run(false);
})();
