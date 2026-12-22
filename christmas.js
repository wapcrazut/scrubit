// Christmas easter egg: from December 1 to January 6, tap the dot in the title three times.
// Tap three more times to put everything away. Purely decorative: it never touches photos.
(function(){
  "use strict";
  const now = new Date();
  const inSeason = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
  if (!inSeason) return;

  const dot = document.querySelector('header h1 .dot');
  const fileList = document.getElementById('fileList');
  const HAT = '<svg class="xmas-hat" viewBox="0 0 24 20" aria-hidden="true"><path d="M4 15C5 7 11 2 20 6c-3 1-3 5-1 9z" fill="#b3372f"/><rect x="2" y="14" width="19" height="5" rx="2.5" fill="#fff" stroke="#a9a595"/><circle cx="20.5" cy="6.5" r="2.7" fill="#fff" stroke="#a9a595"/></svg>';
  const SANTA = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52"><path fill="#27405a" d="M0 0h52v52H0z"/><path fill="#fff" d="M11 27h30c0 13-6 20-15 20S11 40 11 27z"/><path fill="#f0c9a8" d="M16 23h20v7c0 5-4 7-10 7s-10-2-10-7z"/><path fill="#b3372f" d="M13 20C15 8 26 3 40 11c-4 1-3 5-1 9z"/><rect width="32" height="6" x="10" y="18" fill="#fff" rx="3"/><circle cx="41" cy="12" r="4" fill="#fff"/><circle cx="21.500" cy="28" r="1.500"/><circle cx="30.500" cy="28" r="1.500"/><circle cx="26" cy="31.500" r="2" fill="#d98b73"/><path fill="#fff" d="M18 36q4-4 8-1 4-3 8 1-4 3-8 1-4 2-8-1z"/></svg>');
  const ROWS = [
    ['Location', '90.0000° N (North Pole)'],
    ['Altitude', 'Rooftop'],
    ['Camera', 'Elf-made, one of a kind'],
    ['Artist', 'S. Claus'],
    ['Date taken', 'December 24, 23:59'],
    ['Notes', 'Checked twice']
  ];

  let taps = 0, timer, parts = null;

  dot.addEventListener('click', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { taps = 0; }, 800);
    if (++taps < 3) return;
    taps = 0;
    if (parts) { parts.forEach(el => el.remove()); parts = null; }
    else parts = [addHat(), addSnow(), addCard()];
  });

  function el(tag, className, text){
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function addHat(){
    dot.insertAdjacentHTML('beforeend', HAT);
    return dot.lastElementChild;
  }

  function addSnow(){
    const snow = el('div', 'xmas-snow');
    snow.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 45; i++) {
      const flake = el('i', '');
      const size = 4 + Math.random() * 6;
      flake.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
        `animation-duration:${6 + Math.random() * 6}s;animation-delay:${Math.random() * 5}s;--drift:${Math.random() * 80 - 40}px`;
      snow.appendChild(flake);
    }
    document.body.appendChild(snow);
    return snow;
  }

  // Looks like a normal result card, with no download: there's no real file behind it.
  function addCard(){
    const card = el('div', 'card file-card');
    const top = el('div', 'file-top');
    const thumb = el('img', 'thumb');
    thumb.src = SANTA;
    thumb.alt = '';
    const info = el('div', 'file-info');
    info.append(el('div', 'file-name', 'santa-selfie.jpg'), el('div', 'file-status', 'Merry Christmas!'));
    top.append(thumb, info);

    const list = el('div', 'meta-list');
    const rows = ROWS.map(([label, value]) => {
      const row = el('div', 'meta-row');
      const wrap = el('div', 'meta-value-wrap');
      wrap.append(el('span', 'meta-value', value), el('div', 'meta-bar'));
      row.append(el('div', 'meta-label', label), wrap);
      list.appendChild(row);
      return row;
    });

    const stamp = el('div', 'stamp', 'NICE LIST');
    card.append(top, list, stamp);
    fileList.prepend(card);
    card.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

    // Leave time to read each line before it's blacked out.
    rows.forEach((row, i) => setTimeout(() => row.classList.add('redacted'), 2500 + i * 350));
    setTimeout(() => stamp.classList.add('show'), 2500 + rows.length * 350 + 300);
    return card;
  }
})();
