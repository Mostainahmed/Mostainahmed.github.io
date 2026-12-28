// Visitor counter (GoatCounter): counts page views without cookies. Added here once for every page
// that loads site.js, the lesson pages too.
const counter = document.createElement('script');
counter.async = true;
counter.src = 'https://gc.zgo.at/count.js';
counter.dataset.goatcounter = 'https://mostain.goatcounter.com/count';
document.body.append(counter);
