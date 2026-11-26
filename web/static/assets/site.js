// grythyttan.online — språkväxlaren och anmälningsformuläret (ORDER W1).
// Ingen hämtning av texter: båda språken ligger inline i #i18n.
(function () {
  'use strict';
  var root = document.documentElement;
  var data = {};
  try { data = JSON.parse(document.getElementById('i18n').textContent); } catch (e) { data = {}; }

  function t(lang, key) {
    var table = data[lang] || {};
    return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : null;
  }

  function apply(lang) {
    if (!data[lang]) lang = 'sv';
    root.lang = lang;
    root.setAttribute('data-lang', lang);
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) {
      var v = t(lang, nodes[i].getAttribute('data-t'));
      if (v !== null) nodes[i].textContent = v;
    }
    var withAttrs = document.querySelectorAll('[data-t-attr]');
    for (var j = 0; j < withAttrs.length; j++) {
      var pairs = withAttrs[j].getAttribute('data-t-attr').split(',');
      for (var k = 0; k < pairs.length; k++) {
        var p = pairs[k].split(':');
        var val = t(lang, (p[1] || '').trim());
        if (val !== null) withAttrs[j].setAttribute(p[0].trim(), val);
      }
    }
    var buttons = document.querySelectorAll('.lang button');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].setAttribute('aria-pressed', buttons[b].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
    var sprak = document.querySelectorAll('input[name="sprak"]');
    for (var s = 0; s < sprak.length; s++) sprak[s].value = lang;
    root.classList.remove('i18n-pending');
  }

  var current = root.getAttribute('data-lang') === 'en' ? 'en' : 'sv';
  apply(current);

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest && ev.target.closest('.lang button');
    if (!btn) return;
    current = btn.getAttribute('data-lang');
    try { localStorage.setItem('nexus-lang', current); } catch (e) { /* privat läge: valet gäller sidan ut */ }
    apply(current);
  });

  // --- anmälan -------------------------------------------------------------
  var form = document.querySelector('form.notify');
  if (!form || !window.fetch || !window.FormData) return;
  var status = form.querySelector('.status');
  var button = form.querySelector('button[type="submit"]');
  var email = form.querySelector('input[name="email"]');
  var consent = form.querySelector('input[name="samtycke"]');

  function say(key, kind) {
    status.textContent = t(current, key) || '';
    status.setAttribute('data-t', key);
    status.className = 'status ' + (kind || '');
  }

  var interests = form.querySelector('fieldset.interests');
  var interestBoxes = form.querySelectorAll('input[name="intresse"]');

  // Svar på en anmälan utan JavaScript: Workern skickar tillbaka hit med
  // ?anmalan=ok|ogiltig|intresse|grans|fel.
  var RESULT_KEYS = { ok: ['notify.ok', 'ok'], ogiltig: ['notify.errorInvalid', 'err'], intresse: ['notify.errorInterest', 'err'], grans: ['notify.errorRate', 'err'], fel: ['notify.error', 'err'] };
  try {
    var result = new URLSearchParams(location.search).get('anmalan');
    if (result && RESULT_KEYS[result]) say(RESULT_KEYS[result][0], RESULT_KEYS[result][1]);
  } catch (e) { /* gamla webbläsare: ingen statusrad */ }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    var anyInterest = false;
    for (var i = 0; i < interestBoxes.length; i++) if (interestBoxes[i].checked) anyInterest = true;
    email.setAttribute('aria-invalid', emailOk ? 'false' : 'true');
    interests.setAttribute('aria-invalid', anyInterest ? 'false' : 'true');
    consent.setAttribute('aria-invalid', consent.checked ? 'false' : 'true');
    if (!emailOk) { say('notify.errorInvalid', 'err'); email.focus(); return; }
    if (!anyInterest) { say('notify.errorInterest', 'err'); interestBoxes[0].focus(); return; }
    if (!consent.checked) { say('notify.errorInvalid', 'err'); consent.focus(); return; }
    button.disabled = true;
    say('notify.sending', '');
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (res.ok && body.ok) {
          form.reset();
          var sp = form.querySelector('input[name="sprak"]');
          if (sp) sp.value = current;
          say('notify.ok', 'ok');
        } else if (res.status === 429) {
          say('notify.errorRate', 'err');
        } else if (res.status === 400) {
          say(body.error === 'intresse' ? 'notify.errorInterest' : 'notify.errorInvalid', 'err');
        } else {
          say('notify.error', 'err');
        }
      });
    }).catch(function () {
      say('notify.error', 'err');
    }).then(function () {
      button.disabled = false;
    });
  });
})();
