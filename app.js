/* Shared by the portal, the coach page and the Desk: sign-in, requests, small helpers. */
var FOUNDRY = (function () {
  var API = 'https://dxkmdjdkwmarifzelakr.supabase.co', KEY = 'sb_publishable_cgxjr49Fp01dLdEvycazwQ_D1s6eqKH', PORTAL = 'https://starkefoundry.com/my-foundry.html';
  var demo = window.FOUNDRY_DEMO, sb = demo ? null : window.supabase.createClient(API, KEY, { auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }); }
  function time(t) { return new Date(t).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }); }
  function lines(t) { return esc(t).split(/\n\s*\n/).map(function (p) { return '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join(''); }
  function url(u) { return /^https?:\/\//i.test(u || '') ? esc(u) : '#'; }
  var SAY = { SIGN_IN: 'Please sign in again.', PAUSED: 'Your program is paused until the second payment is made.', WEEK_CLOSED: 'This week is not open yet.', WORK_NEEDED: 'Write something or add a link first.', LINK_NOT_VALID: 'A link must start with https://.', MESSAGE_NEEDED: 'Write a message first.', FORMAT_NEEDED: 'Choose print or audiobook.', ADDRESS_NEEDED: 'Please complete the address.',
    AFTER_MIDNIGHT: 'It is almost midnight in Los Angeles. Please pay after midnight, so that your payment dates are right.', PAYMENT_BEING_RECORDED: 'Your payment is being recorded. Please reload in a minute.', TERMS_NOT_ACCEPTED: 'The page has changed since you opened it. Please reload it.', PAYMENT_NOT_AGREED: 'The dates have changed since you opened this page. Please reload it.', NOTHING_TO_STOP: 'There is no payment left to cancel.', NOTHING_TO_PAY: 'There is nothing to pay. Please reload the page.',
    CHAPTER_NOT_LOADED: 'This chapter is not in the portal yet. We will write to you when it is.', PROGRAM_COMPLETE: 'Your program is complete, so this can no longer be changed.', NOT_AT_THE_DESK: 'This address has no access to the Desk.', NOT_A_COACH: 'This address is not an active coach.', REASON_NEEDED: 'Write the reason, in at least a sentence.', CHECKS_MISSING: 'Confirm identity and profile first.', ANOTHER_PROGRAM_RUNNING: 'This person is in a program now. A second one cannot start until it ends.', ALREADY_DECIDED: 'This is already decided.', EARLIER_APPLICATION_FIRST: 'Someone who applied earlier is still waiting for a seat decision. Decide that one first.', NO_SEAT_ASKED_FOR: 'This person did not ask for a seat.', REFERENCE_NEEDED: 'Write the sponsor order number.', NUMBER_NOT_VALID: 'Write a number from 1 to 50.', PROGRAM_NOT_READY: 'This program is not ready to open.',
    VELOCITY_HAS_STARTED: 'Week 6 is handed in, so the question can no longer change.', TOO_EARLY: 'The final review opens with week 10.', REVIEW_TOO_SHORT: 'Write at least a few sentences.', REVIEW_NEEDED: 'Write the review first.', TIME_NOT_VALID: 'Choose a time in the future.', SESSION_IS_OVER: 'This session has already taken place.', QUESTION_NEEDED: 'Write the question first.', NOTE_NEEDED: 'Write the note first.', NOT_OPEN: 'This is not possible now. Please reload the page.' };
  function say(e) { return SAY[e && e.message] || 'That did not work. Please try again, or write to hello@starkefoundry.com.'; }
  async function call(action, body, file) {
    if (demo) return demo(action, body || {});
    var s = (await sb.auth.getSession()).data.session; if (!s) throw new Error('SIGN_IN');
    var r = await fetch(API + '/functions/v1/program', { method: 'POST', cache: 'no-store', headers: { Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action: action }, body)) });
    if (file && r.ok) return { blob: await r.blob(), name: ((r.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/) || [])[1] || 'chapter.epub' };
    var j = await r.json().catch(function () { return {}; }); if (!r.ok) throw new Error(j.error || 'FAILED'); return j;
  }
  /* run a button's work once, and show what happened next to it */
  async function act(b, work) { var m = b.parentNode.querySelector('.msg') || b.parentNode.appendChild(Object.assign(document.createElement('p'), { className: 'msg' })); m.setAttribute('role', 'status'); b.disabled = true; m.textContent = ''; m.classList.remove('bad'); try { var t = await work(); if (typeof t === 'string') m.textContent = t; } catch (e) { m.textContent = say(e); m.classList.add('bad'); } finally { b.disabled = false; } }
  function signIn(root, title, start) {
    root.innerHTML = '<h1>' + title + '</h1><p class="lead" style="margin-top:18px">We send a link to your email. There is no password.</p><form id="in"><label>Email<input type="email" id="mail" autocomplete="email" required></label><button class="btn" type="submit">Send me the link</button><p class="err" id="inerr" role="alert"></p></form>';
    $('in').addEventListener('submit', async function (ev) { ev.preventDefault(); var b = this.querySelector('button'), mail = $('mail').value.trim(); b.disabled = true;
      var o = await sb.auth.signInWithOtp({ email: mail, options: { emailRedirectTo: PORTAL, shouldCreateUser: true } }); b.disabled = false;
      if (o.error) { $('inerr').textContent = 'We could not send the link. Please wait a minute and try again.'; return; }
      root.innerHTML = '<h1>Check your email.</h1><p class="lead" style="margin-top:18px">We have sent a link to ' + esc(mail) + '. Open it on this device.</p>'; });
  }
  async function boot(root, title, start) {
    if (demo) return start();
    var s = (await sb.auth.getSession()).data.session; if (!s) { signIn(root, title, start); sb.auth.onAuthStateChange(function (ev, x) { if (ev === 'SIGNED_IN' && x && $('in')) start(); }); return; }
    start();
  }
  async function out() { if (sb) await sb.auth.signOut(); location.href = 'my-foundry.html'; }
  return { $: $, esc: esc, day: day, time: time, lines: lines, url: url, say: say, call: call, act: act, boot: boot, out: out, demo: !!demo };
})();
