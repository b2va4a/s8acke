/* S8ACKE — cookie consent
   Stores the visitor's choice in localStorage ("s8acke_consent").
   Analytics should only load when consent.analytics === true:
     window.addEventListener('s8acke:consent', e => { if (e.detail.analytics) loadAnalytics(); });
   or check S8ackeConsent.get() on page load.
   Any element with [data-cookie-settings] reopens the preferences.
*/
(function () {
  var KEY = 's8acke_consent';
  var VERSION = 1; // bump to ask everyone again after policy changes

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      return c && c.v === VERSION ? c : null;
    } catch (e) { return null; }
  }
  function save(analytics) {
    var c = { v: VERSION, necessary: true, analytics: !!analytics, date: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('s8acke:consent', { detail: c }));
    return c;
  }

  var css = '' +
  '.ck{position:fixed;left:50%;bottom:24px;transform:translate(-50%,30px);z-index:1000;width:min(720px,calc(100% - 32px));' +
    'background:#0f2a20;color:#f1ead8;font-family:Manrope,system-ui,sans-serif;border:1px solid rgba(241,234,216,.18);' +
    'box-shadow:0 30px 60px -20px rgba(0,0,0,.55);opacity:0;transition:opacity .5s ease,transform .6s cubic-bezier(.2,.7,.2,1)}' +
  '.ck.show{opacity:1;transform:translate(-50%,0)}' +
  '.ck-in{display:grid;grid-template-columns:64px 1fr;gap:22px;padding:26px 28px}' +
  '.ck-ic{width:64px;height:64px}' +
  '.ck h2{font-family:Marcellus,serif;font-weight:400;text-transform:uppercase;font-size:22px;letter-spacing:.02em;margin:0 0 8px}' +
  '.ck p{font-size:13.5px;line-height:1.6;margin:0;opacity:.82}' +
  '.ck p a{color:#f1ead8;text-underline-offset:3px}' +
  '.ck-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}' +
  '.ck button{font-family:inherit;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;padding:13px 20px;cursor:pointer;' +
    'border:1px solid rgba(241,234,216,.4);background:transparent;color:#f1ead8;transition:background .25s,color .25s,border-color .25s}' +
  '.ck button:hover{border-color:#f1ead8;background:rgba(241,234,216,.08)}' +
  '.ck button.pri{background:#f1ead8;color:#16150f;border-color:#f1ead8}' +
  '.ck button.pri:hover{background:#fff}' +
  '.ck button.lnk{border:none;padding:13px 4px;text-decoration:underline;text-underline-offset:4px;margin-left:auto}' +
  '.ck-prefs{display:none;border-top:1px solid rgba(241,234,216,.15);margin-top:20px;padding-top:6px}' +
  '.ck.open .ck-prefs{display:block}' +
  '.ck-row{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:14px 0;border-bottom:1px solid rgba(241,234,216,.1)}' +
  '.ck-row b{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;margin-bottom:4px}' +
  '.ck-row span{font-size:12.5px;opacity:.7;line-height:1.5}' +
  '.ck-sw{position:relative;flex:none;width:44px;height:24px}' +
  '.ck-sw input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer;z-index:1}' +
  '.ck-sw i{position:absolute;inset:0;border:1px solid rgba(241,234,216,.45);border-radius:20px;transition:background .25s}' +
  '.ck-sw i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#f1ead8;transition:transform .25s}' +
  '.ck-sw input:checked+i{background:#b89d68;border-color:#b89d68}' +
  '.ck-sw input:checked+i::after{transform:translateX(20px)}' +
  '.ck-sw input:disabled{cursor:not-allowed}.ck-sw input:disabled+i{opacity:.55}' +
  '.ck-sw input:focus-visible+i{outline:2px solid #b89d68;outline-offset:2px}' +
  '@media (max-width:600px){.ck{bottom:0;width:100%;border-left:0;border-right:0}.ck-in{grid-template-columns:1fr;gap:12px;padding:22px 20px}' +
    '.ck-ic{width:40px;height:40px}.ck button{flex:1 1 auto}.ck button.lnk{margin-left:0;flex-basis:100%}}';

  var html = '' +
  '<div class="ck-in">' +
    '<svg class="ck-ic" viewBox="0 0 64 64" fill="none" stroke="#f1ead8" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="30" stroke-width=".7" opacity=".5"/><circle cx="33" cy="33" r="22" stroke-width=".8" opacity=".75"/>' +
      '<circle cx="34" cy="34" r="14" stroke-width=".9"/><circle cx="34.5" cy="34.5" r="6" stroke-width="1"/><circle cx="34.5" cy="34.5" r="2.2" fill="#f1ead8"/></svg>' +
    '<div>' +
      '<h2 id="ck-title">A word before you walk on</h2>' +
      '<p>We use essential cookies to keep this site working. With your permission, we would also like to use analytics cookies to understand, in aggregate, how the site is used. ' +
      'Read more in our <a href="privacy.html#cookies">Privacy Policy</a>.</p>' +
      '<div class="ck-prefs" id="ck-prefs">' +
        '<div class="ck-row"><div><b>Strictly necessary</b><span>Keep the site secure and remember your choices. Always on.</span></div>' +
          '<label class="ck-sw"><input type="checkbox" checked disabled aria-label="Strictly necessary cookies, always on"><i></i></label></div>' +
        '<div class="ck-row"><div><b>Analytics</b><span>Help us see which pages are read, in aggregate. Off unless you turn it on.</span></div>' +
          '<label class="ck-sw"><input type="checkbox" id="ck-an" aria-label="Analytics cookies"><i></i></label></div>' +
      '</div>' +
      '<div class="ck-btns">' +
        '<button type="button" class="pri" data-ck="accept">Accept all</button>' +
        '<button type="button" data-ck="reject">Reject all</button>' +
        '<button type="button" data-ck="save" hidden>Save choices</button>' +
        '<button type="button" class="lnk" data-ck="prefs" aria-expanded="false" aria-controls="ck-prefs">Manage preferences</button>' +
      '</div>' +
    '</div>' +
  '</div>';

  var box;

  function build() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    box = document.createElement('div');
    box.className = 'ck';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'ck-title');
    box.setAttribute('aria-live', 'polite');
    box.innerHTML = html;
    document.body.appendChild(box);

    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ck]');
      if (!b) return;
      var a = b.getAttribute('data-ck');
      if (a === 'accept') { save(true); hide(); }
      else if (a === 'reject') { save(false); hide(); }
      else if (a === 'save') { save(document.getElementById('ck-an').checked); hide(); }
      else if (a === 'prefs') togglePrefs(!box.classList.contains('open'));
    });
  }

  function togglePrefs(open) {
    box.classList.toggle('open', open);
    box.querySelector('[data-ck="save"]').hidden = !open;
    var p = box.querySelector('[data-ck="prefs"]');
    p.setAttribute('aria-expanded', open);
    p.textContent = open ? 'Hide preferences' : 'Manage preferences';
  }

  function show(withPrefs) {
    if (!box) build();
    var c = read();
    document.getElementById('ck-an').checked = !!(c && c.analytics);
    togglePrefs(!!withPrefs);
    box.style.display = '';
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('show'); }); });
    setTimeout(function () { box.querySelector('.pri').focus({ preventScroll: true }); }, 50);
  }

  function hide() {
    box.classList.remove('show');
    setTimeout(function () { box.style.display = 'none'; }, 600);
  }

  window.S8ackeConsent = {
    get: read,
    open: function () { show(true); },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} show(false); }
  };

  function init() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-cookie-settings]');
      if (t) { e.preventDefault(); show(true); }
    });
    var c = read();
    if (c) window.dispatchEvent(new CustomEvent('s8acke:consent', { detail: c }));
    else setTimeout(function () { show(false); }, 900);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
