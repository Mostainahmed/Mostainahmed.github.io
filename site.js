// Builds the email link in the browser, so simple spam bots don't find the address in the HTML.
document.querySelectorAll('[data-mail]').forEach((a) => {
  const address = a.dataset.mail.split('').reverse().join('');
  a.href = 'mailto:' + address;
  if (!a.textContent.trim()) a.textContent = address;
});


// Visitor counter (GoatCounter): counts page views without cookies. Added here once for every page
// that loads site.js, the lesson pages too.
const counter = document.createElement('script');
counter.async = true;
counter.src = 'https://gc.zgo.at/count.js';
counter.dataset.goatcounter = 'https://mostain.goatcounter.com/count';
document.body.append(counter);
