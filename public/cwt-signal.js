// Code with Tanvir: website visit alerts for Sales Agent 4.
// Add to the public folder of codewithtanvir.in and load it on every page:
//   Next.js:  <Script src="/cwt-signal.js" strategy="afterInteractive" />
// It does nothing for ordinary visitors. It only runs when the page was opened
// from a follow-up email link that carries a lead code (?ref=CWT-...).
// Mention this in your privacy policy.
(function () {
  var URL_TO_CALL = 'https://leadautomation.app.n8n.cloud/webhook/cwt-sales-signal';
  var CODE = /^CWT-[0-9]{10}-[0-9]{1,2}$/;

  var ref = new URLSearchParams(location.search).get('ref') || '';
  if (!CODE.test(ref)) return;

  function send(event) {
    fetch(URL_TO_CALL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: ref, event: event, page: location.pathname }),
      keepalive: true
    }).catch(function () {});
  }

  // Wait five seconds so quick bounces and most link previews are not counted.
  // If they tap WhatsApp or Contact first, report that instead.
  var sent = false;
  function once(event) {
    if (sent) return;
    sent = true;
    send(event);
  }
  setTimeout(function () { once('visit'); }, 5000);

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (/wa\.me|whatsapp/i.test(a.href)) once('whatsapp');
    else if (/\/contact/i.test(a.href)) once('contact');
  });
})();
