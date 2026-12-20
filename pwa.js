// Registers the service worker that makes Scrubit installable and usable offline.
// Kept out of script.js because the tests load that file without a browser.
(function(){
  "use strict";
  // Service workers need http(s); opening index.html as a file just skips this.
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* the page works without it */ });
  });
})();
