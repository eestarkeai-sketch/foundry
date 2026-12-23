/* The Desk opens and closes each program. Without its answer, the form stays closed. */
(function () {
  var API = 'https://dxkmdjdkwmarifzelakr.supabase.co/functions/v1/program', f = document.getElementById('app'), b = f.querySelector('button'), err = f.querySelector('.err'), p = f.dataset.program;
  var post = function (o) { return fetch(API, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error); return j; }); }); };
  post({ action: 'open_programs' }).then(function (r) { if (r.open[p] !== true) return; document.getElementById('closed').hidden = true; b.disabled = false; if (r.seats && r.seats[p]) { document.getElementById('conditions').textContent = r.seats[p]; document.getElementById('seat').hidden = false; } }).catch(function () {});
  f.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (b.disabled) return; b.disabled = true; err.textContent = '';
    var v = function (n) { return f.elements[n].value.trim(); };
    post({ action: 'apply', program: p, name: v('name'), email: v('email'), phone: v('phone'), city: v('city'), profile: v('profile'), evidence: v('evidence'), seat: f.elements.seat.checked && !document.getElementById('seat').hidden,
      answers: [].map.call(f.querySelectorAll('textarea'), function (t) { return { q: t.parentNode.firstChild.textContent, a: t.value.trim() }; }) })
      .then(function (r) { f.hidden = true; var d = document.getElementById('done'); if (r.already) d.textContent = 'We already have an application to ' + p + ' from this address, and we are reading it. We reply within three business days.'; d.hidden = false; window.scrollTo(0, 0); })
      .catch(function (e) { b.disabled = false; err.textContent = e.message === 'APPLICATIONS_CLOSED' ? 'Applications to ' + p + ' have just closed.' : e.message === 'LINK_NOT_VALID' ? 'The link to your professional profile must start with https://.' : 'We could not send it just now. Please try again, or write to hello@starkefoundry.com.'; });
  });
})();
