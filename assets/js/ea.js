/* ExpertAndre: forms open WhatsApp with the typed message (no server needed). */
(function () {
  'use strict';
  Array.prototype.forEach.call(document.querySelectorAll('form[data-wa]'), function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = f.elements.name.value.trim(), m = f.elements.message.value.trim(), t = f.elements.topic ? f.elements.topic.value : '';
      if (!n || m.length < 10) { f.classList.add('invalid'); return; }
      var text = 'Hi Andre, I\'m ' + n + '. ' + (t ? '[' + t + '] ' : '') + m;
      window.open('https://wa.me/16232019739?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('form[data-review]'), function (f) {
    var words = {1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Excellent'}, tags = [];
    var $ = function (id) { return document.getElementById(id); };
    function stars() { var n = +f.querySelector('input[name=stars]:checked').value; return '\u2605'.repeat(n) + '\u2606'.repeat(5 - n); }
    function paint() {
      var n = +f.querySelector('input[name=stars]:checked').value, msg = f.elements.message.value.trim(), nm = f.elements.name.value.trim();
      $('rvWord').textContent = words[n]; $('pvStars').textContent = stars(); $('rvCount').textContent = f.elements.message.value.length;
      $('pvText').textContent = (tags.length ? tags.join(' \u00b7 ') + (msg ? ' \u2014 ' : '') : '') + (msg || (tags.length ? '' : 'Your note appears here as a preview.'));
      $('pvWho').textContent = '\u2014 ' + (nm || 'Your name');
    }
    Array.prototype.forEach.call(f.querySelectorAll('.chip'), function (c) {
      c.addEventListener('click', function () {
        var on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', String(on));
        tags = Array.prototype.map.call(f.querySelectorAll('.chip[aria-pressed=true]'), function (x) { return x.textContent; }); paint();
      });
    });
    f.addEventListener('input', paint); f.addEventListener('change', paint); paint();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = f.elements.name.value.trim(), m = f.elements.message.value.trim(), r = f.elements.role.value.trim();
      if (!n || (m.length < 5 && !tags.length)) { f.classList.add('invalid'); return; }
      var text = 'New website review for Andre\nName: ' + n + (r ? '\nRole: ' + r : '') + '\nRating: ' + f.querySelector('input[name=stars]:checked').value + '/5' + (tags.length ? '\nStood out: ' + tags.join(', ') : '') + (m ? '\nNote: ' + m : '');
      window.open('https://wa.me/16232019739?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  });
  var v = document.getElementById('proofVideo'), c = document.getElementById('proofCover');
  if (v && c) c.addEventListener('click', function () { c.hidden = true; v.controls = true; v.play(); });
})();
