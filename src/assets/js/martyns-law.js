/* Martyn's Law guide: the tier checker. It only shows and hides; every word it shows is in the page,
   and without JavaScript the checker stays hidden and the page itself answers the same questions. */
(function () {
  'use strict';
  var form = document.querySelector('[data-mlc]');
  if (!form) return;
  var box = document.querySelector('[data-mlc-result]');
  var outs = box.querySelectorAll('[data-result]');
  var empty = box.querySelector('[data-mlc-empty]');
  var note = box.querySelector('[data-mlc-note]');
  var fine = box.querySelector('[data-mlc-fine]');
  var again = box.querySelector('[data-mlc-again]');
  var say = box.querySelector('[data-mlc-say]');
  var use = form.elements.use;
  var steps = {};
  form.querySelectorAll('[data-step]').forEach(function (el) { steps[el.getAttribute('data-step')] = el; });

  function val(name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el.tagName === 'SELECT') return el.value;
    var on = form.querySelector('input[name="' + name + '"]:checked');
    return on ? on.value : '';
  }

  // Which questions to show, and which answer (if the answers so far settle it)
  function decide() {
    var kind = val('kind');
    if (kind === 'premises') {
      var u = val('use');
      if (!u) return { show: ['kind', 'use'] };
      if (u === 'none') return { show: ['kind', 'use'], result: 'p-none' };
      var people = val('people');
      var show = ['kind', 'use', 'people'];
      if (!people) return { show: show };
      if (people === 'under') return { show: show, result: 'p-under' };
      var always = use.options[use.selectedIndex].hasAttribute('data-standard');
      if (people === 'enh' && !always) return { show: show, result: 'p-enh' };
      return { show: show, result: people === 'enh' ? 'p-std-special' : 'p-std' };
    }
    if (kind === 'event') {
      // each answer of "no" settles it: not a qualifying event
      var order = ['public', 'checks', 'crowd'];
      var shown = ['kind'];
      for (var i = 0; i < order.length; i++) {
        shown.push(order[i]);
        var v = val(order[i]);
        if (!v) return { show: shown };
        if (v === 'no') return { show: shown, result: 'e-' + order[i] };
      }
      shown.push('venue');
      var venue = val('venue');
      return venue ? { show: shown, result: 'e-venue-' + venue } : { show: shown };
    }
    return { show: ['kind'] };
  }

  function update() {
    var d = decide();
    var shown = null;
    Object.keys(steps).forEach(function (k) { steps[k].hidden = d.show.indexOf(k) < 0; });
    outs.forEach(function (o) {
      var on = o.getAttribute('data-result') === d.result;
      o.hidden = !on;
      if (on) shown = o;
    });
    empty.hidden = !!shown;
    fine.hidden = !shown;
    again.hidden = !val('kind');
    // a caveat for some uses (stations, airports), shown with any premises answer but "none of these"
    var opt = use.selectedIndex > 0 ? use.options[use.selectedIndex] : null;
    var extra = shown && val('kind') === 'premises' && d.result !== 'p-none' && opt ? opt.getAttribute('data-note') || '' : '';
    note.textContent = extra;
    note.hidden = !extra;
    // screen readers hear the answer: its heading and first sentence
    say.textContent = shown ? shown.querySelector('.mlc-tier').textContent + '. ' + shown.querySelector('.mlc-tier + p').textContent : '';
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  box.querySelector('[data-mlc-reset]').addEventListener('click', function () {
    form.reset();
    update();
    form.querySelector('input[name="kind"]').focus();
  });
  update();
})();
