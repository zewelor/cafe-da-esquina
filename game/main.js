// Café da Esquina — view + interaction layer.
(() => {
  const D = window.CAFE_DATA;
  const K = window.GAKernel(window.GAME_RULES);
  const params = new URLSearchParams(location.search);
  const seedParam = Number(params.get('seed'));
  const seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam >>> 0 : ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) || 1;
  K.api.reset(seed);
  window.__GA__ = K.api;
  window.__CAFE__ = { K, D, seed };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  const money = (n) => `${Number(n || 0).toFixed(2).replace('.', ',')} €`;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  const refs = {
    overlay: $('#overlay'), notebook: $('#notebook'), help: $('#help'),
    shiftName: $('#shiftName'), dots: $('#dots'), coins: $('#coins'), hearts: $('#hearts'),
    streakChip: $('#streakChip'), streakNum: $('#streakNum'),
    bubble: $('#bubble'), orderText: $('#orderText'), translation: $('#translation'),
    translationPl: $('#translationPl'), translationNote: $('#translationNote'),
    patienceFill: $('#patienceFill'), patienceNum: $('#patienceNum'),
    hintBtn: $('#hintBtn'), speakBtn: $('#speakBtn'),
    customerLayer: $('#customerLayer'), avatarSvg: $('#avatarSvg'), customerName: $('#customerName'),
    sceneEmpty: $('#sceneEmpty'), scene: $('#scene'), stamp: $('#stamp'),
    trayLines: $('#trayLines'), trayEmpty: $('#trayEmpty'), trayTotal: $('#trayTotal'),
    serveBtn: $('#serveBtn'), tableNo: $('#tableNo'), trayNote: $('#trayNote'), goalLine: $('#goalLine'),
    menuGrid: $('#menuGrid'), notebookList: $('#notebookList'), live: $('#live'),
    muteBtn: $('#muteBtn'), notebookBtn: $('#notebookBtn'),
  };

  let activeTab = 'bebidas';
  let lastFocusKey = null;
  let lastAvatar = null;
  let lastCustomerId = null;
  let lastConfetti = null;
  let lastMenuBuild = null;
  let avatarSeq = 0;

  function getBest() {
    try { return Number(localStorage.getItem('cafe-esquina-best')) || 0; } catch (_) { return 0; }
  }
  function setBest(value) {
    try { localStorage.setItem('cafe-esquina-best', String(value)); } catch (_) { /* ignore */ }
  }

  /* ---------------------------------------------------------------- icons */
  const ICONS = {
    coffee: `<ellipse cx="24" cy="40" rx="14" ry="3" fill="#4a3428" opacity=".12"/><path d="M12 16h21v10a7 7 0 0 1-7 7h-7a7 7 0 0 1-7-7V16Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M33 19h3.5a5 5 0 0 1 0 10H33" fill="none" stroke="#4a3428" stroke-width="2"/><ellipse cx="22.5" cy="16" rx="10.5" ry="3.4" fill="#6b3b22"/><path d="M18 9c-1 2 1 3 0 5M24 8c-1 2 1 3 0 5" fill="none" stroke="#9b8264" stroke-width="1.6" stroke-linecap="round"/>`,
    galao: `<path d="M16 9h16l-2 28a4 4 0 0 1-4 3h-4a4 4 0 0 1-4-3L16 9Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M17 26h14l-1.5 11a4 4 0 0 1-4 3h-3a4 4 0 0 1-4-3L17 26Z" fill="#c58a52"/><path d="M18 20h12l.7 6H17.3l.7-6Z" fill="#f4dfb9"/><ellipse cx="24" cy="10" rx="8" ry="2.5" fill="#fff3d6" stroke="#4a3428" stroke-width="1.6"/><path d="M29 6l6 4" stroke="#4a3428" stroke-width="1.6" stroke-linecap="round"/>`,
    halfcup: `<ellipse cx="24" cy="40" rx="14" ry="3" fill="#4a3428" opacity=".12"/><path d="M12 15h21v11a7 7 0 0 1-7 7h-7a7 7 0 0 1-7-7V15Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M13 24h20v2a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7v-2Z" fill="#c58a52"/><path d="M33 18h3.5a5 5 0 0 1 0 10H33" fill="none" stroke="#4a3428" stroke-width="2"/><path d="M13 22h21" stroke="#e8cda2" stroke-width="3"/>`,
    tea: `<ellipse cx="24" cy="40" rx="14" ry="3" fill="#4a3428" opacity=".12"/><path d="M11 15h22v12a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8V15Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M34 18h3a5 5 0 0 1 0 10h-3" fill="none" stroke="#4a3428" stroke-width="2"/><path d="M13 19h20" stroke="#b4713b" stroke-width="5"/><path d="M31 9l5 1-6 7-3-2 4-6Z" fill="#e0a63c" stroke="#4a3428" stroke-width="1.4"/><path d="M30 10c-3 3-4 5-5 8" stroke="#4a3428" stroke-width="1.2" fill="none"/>`,
    juice: `<path d="M15 11h18l-2 29a4 4 0 0 1-4 3h-6a4 4 0 0 1-4-3L15 11Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M17 23h14l-1.6 17a4 4 0 0 1-4 3h-3a4 4 0 0 1-4-3L17 23Z" fill="#e9a13d"/><circle cx="24" cy="30" r="6" fill="#f6c45a"/><path d="M24 24v12M18 30h12" stroke="#fff3c9" stroke-width="1.4"/><path d="M29 5l-4 18" stroke="#c2603f" stroke-width="2" stroke-linecap="round"/>`,
    water: `<path d="M16 10h16l-1.5 29a4 4 0 0 1-4 3h-5a4 4 0 0 1-4-3L16 10Z" fill="#eef9f7" stroke="#4a3428" stroke-width="2" opacity=".95"/><path d="M17.5 22h13l-1.2 17a4 4 0 0 1-4 3h-2.6a4 4 0 0 1-4-3L17.5 22Z" fill="#9ccbd3" opacity=".7"/><circle cx="22" cy="30" r="2" fill="#fff"/><circle cx="27" cy="37" r="1.4" fill="#fff"/><circle cx="21" cy="39" r="1" fill="#fff"/><ellipse cx="24" cy="10" rx="8" ry="2.3" fill="#d7ecec" stroke="#4a3428" stroke-width="1.5"/>`,
    lemonade: `<path d="M15 12h18l-2 28a4 4 0 0 1-4 3h-6a4 4 0 0 1-4-3L15 12Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M17 25h14l-1.5 15a4 4 0 0 1-4 3h-3a4 4 0 0 1-4-3L17 25Z" fill="#f2d66a"/><circle cx="27" cy="20" r="6" fill="#f4de76" stroke="#d3b449" stroke-width="1.5"/><path d="M27 14v12M21 20h12" stroke="#fff7c8" stroke-width="1.3"/><path d="M31 5l-3 16" stroke="#72855c" stroke-width="2" stroke-linecap="round"/>`,
    wine: `<path d="M24 5c9 0 15 4 15 12 0 9-6 15-15 15S9 26 9 17C9 9 15 5 24 5Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M11 16c2 6 7 10 13 10s11-4 13-10H11Z" fill="#8e2f3d"/><path d="M24 32v8M16 42h16" stroke="#4a3428" stroke-width="2" stroke-linecap="round"/>`,
    beer: `<path d="M12 13h22v26a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V13Z" fill="#efb64c" stroke="#4a3428" stroke-width="2"/><path d="M34 18h3a5 5 0 0 1 0 10h-3" fill="none" stroke="#4a3428" stroke-width="2"/><path d="M12 13c0-5 22-5 22 0v4H12v-4Z" fill="#fff8e9"/><path d="M12 20h22" stroke="#f9e3b2" stroke-width="2" opacity=".8"/><circle cx="19" cy="29" r="2" fill="#fff3cc" opacity=".7"/><circle cx="26" cy="34" r="1.5" fill="#fff3cc" opacity=".7"/>`,
    tart: `<ellipse cx="24" cy="41" rx="16" ry="3" fill="#4a3428" opacity=".12"/><path d="M8 22c2-5 7-8 16-8s14 3 16 8l-3 12c-1 4-6 6-13 6s-12-2-13-6L8 22Z" fill="#d99a46" stroke="#4a3428" stroke-width="2"/><ellipse cx="24" cy="21" rx="14" ry="6" fill="#f4cf6d" stroke="#4a3428" stroke-width="1.6"/><circle cx="18" cy="21" r="2.2" fill="#b4652f"/><circle cx="27" cy="19" r="2" fill="#b4652f"/><circle cx="31" cy="23" r="1.6" fill="#b4652f"/><path d="M11 28c4 2 8 3 13 3s9-1 13-3" stroke="#b97432" stroke-width="1.5" fill="none" opacity=".6"/>`,
    croissant: `<path d="M9 30c0-9 6-17 15-17 9 0 15 8 15 17 0 3-2 5-5 5-3 0-4-2-5-6-1-3-2-5-5-5s-4 2-5 5c-1 4-2 6-5 6-3 0-5-2-5-5Z" fill="#e0a34a" stroke="#4a3428" stroke-width="2"/><path d="M15 20c2 3 3 7 3 11M24 15v14M33 20c-2 3-3 7-3 11" stroke="#b97432" stroke-width="1.5" fill="none" opacity=".75"/>`,
    toast: `<path d="M12 15c0-4 3-7 7-7h10c4 0 7 3 7 7 0 2-1 3-2 4v17a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V19c-1-1-2-2-2-4Z" fill="#e8b76a" stroke="#4a3428" stroke-width="2"/><rect x="19" y="20" width="10" height="8" rx="2" fill="#f8e3a6" stroke="#c6903e" stroke-width="1.4"/><path d="M17 32h14" stroke="#c6903e" stroke-width="2" opacity=".6"/>`,
    sandwich: `<path d="M8 33 24 9l16 24H8Z" fill="#f2cf7f" stroke="#4a3428" stroke-width="2"/><path d="M12 27h24l4 6H8l4-6Z" fill="#fff4df" stroke="#4a3428" stroke-width="2"/><path d="M14 24h20l3 3H11l3-3Z" fill="#8fae6b"/><path d="M16 21h16" stroke="#c96f55" stroke-width="3"/><circle cx="20" cy="18" r="1.2" fill="#b45c42"/><circle cx="28" cy="17" r="1.2" fill="#b45c42"/>`,
    tosta: `<rect x="9" y="10" width="30" height="30" rx="5" fill="#e8b76a" stroke="#4a3428" stroke-width="2"/><path d="M15 15h18v20H15V15Z" fill="#f6d36f" opacity=".7"/><path d="M14 18l20 20M34 18 14 38" stroke="#b97432" stroke-width="1.5" opacity=".6"/><path d="M20 12c0 4-3 5-3 8" stroke="#fff2cf" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cake: `<path d="M15 22h18l-2 18a3 3 0 0 1-3 2.5H20a3 3 0 0 1-3-2.5L15 22Z" fill="#e7c28a" stroke="#4a3428" stroke-width="2"/><ellipse cx="24" cy="22" rx="9" ry="4" fill="#c98e52" stroke="#4a3428" stroke-width="1.6"/><path d="M15 29h18M16 36h16" stroke="#b47a42" stroke-width="1.2" opacity=".6"/><path d="M20 18c0-3 2-4 2-6M27 18c0-3 2-4 2-6" stroke="#c2603f" stroke-width="1.5" stroke-linecap="round"/>`,
    soup: `<path d="M8 24h32c0 9-7 15-16 15S8 33 8 24Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><ellipse cx="24" cy="24" rx="16" ry="5" fill="#d98a4d" stroke="#4a3428" stroke-width="1.6"/><path d="M11 35h26" stroke="#4a3428" stroke-width="2"/><path d="M35 17l3-8" stroke="#b9a894" stroke-width="2" stroke-linecap="round"/><path d="M17 15c-1-2 1-3 0-5M22 13c-1-2 1-3 0-5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`,
    salad: `<path d="M7 24h34c0 9-7 16-17 16S7 33 7 24Z" fill="#e9f0df" stroke="#4a3428" stroke-width="2"/><path d="M13 23c1-6 6-10 11-11-1 5-4 9-8 11Z" fill="#6f8b58"/><path d="M22 22c0-7 5-12 11-13 0 6-4 11-8 13Z" fill="#8aa56c"/><path d="M28 23c3-5 8-7 12-6-2 5-6 8-10 8Z" fill="#5f7a4b"/><circle cx="18" cy="25" r="2.5" fill="#c2603f"/><circle cx="30" cy="26" r="2" fill="#e0a63c"/><path d="M18 17c-2 4-2 6 0 8" stroke="#fff" stroke-width="1.2" opacity=".5"/>`,
    fish: `<ellipse cx="24" cy="29" rx="19" ry="12" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M11 29c5-7 14-9 22-6 3 1 5 3 7 6-2 3-4 5-7 6-8 3-17 1-22-6Z" fill="#e9b25f" stroke="#4a3428" stroke-width="2"/><circle cx="17" cy="27" r="1.6" fill="#4a3428"/><path d="M34 23l6-5v14l-6-5" fill="#d99a46" stroke="#4a3428" stroke-width="2"/><path d="M24 34c2 2 4 2 6 1" stroke="#c2603f" stroke-width="1.4" fill="none"/><circle cx="40" cy="16" r="5" fill="#f3d76c" stroke="#4a3428" stroke-width="1.4"/><path d="M40 11v10M35 16h10" stroke="#fff8c9" stroke-width="1"/>`,
    rice: `<path d="M8 25h32c0 9-7 15-16 15S8 34 8 25Z" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><path d="M11 25c2-6 8-9 13-9s11 3 13 9H11Z" fill="#f4e8cf" stroke="#4a3428" stroke-width="1.6"/><path d="M20 17c2-4 6-5 9-4-1 3-3 5-6 6" fill="#b4653c"/><path d="M29 16c2-3 5-4 7-3-1 3-3 5-5 5" fill="#9a5032"/><path d="M17 22h5M25 20h5M32 22h3" stroke="#d8c5a6" stroke-width="1.4" stroke-linecap="round"/>`,
    chicken: `<path d="M30 9c6-3 11 2 9 8-1 4-5 6-9 5l-8 9c2 5 0 10-5 12-5 2-10-1-11-6-2-6 2-11 7-12l9-9c-1-3 0-6 3-8 2-1 4-1 5 1Z" fill="#d9904f" stroke="#4a3428" stroke-width="2"/><path d="M10 37l-3 4M14 39l-1 5" stroke="#f3e3c3" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="13" r="1.5" fill="#fff0d2" opacity=".7"/>`,
    sugar: `<rect x="14" y="14" width="20" height="20" rx="4" fill="#fff8e9" stroke="#4a3428" stroke-width="2"/><circle cx="20" cy="21" r="1" fill="#c9b48e"/><circle cx="27" cy="19" r="1" fill="#c9b48e"/><circle cx="25" cy="28" r="1" fill="#c9b48e"/><path d="M10 38 38 10" stroke="#c2603f" stroke-width="3" stroke-linecap="round"/>`,
    cinnamon: `<rect x="12" y="10" width="9" height="28" rx="4" transform="rotate(-18 16 24)" fill="#a9613a" stroke="#4a3428" stroke-width="2"/><rect x="25" y="12" width="8" height="26" rx="4" transform="rotate(14 29 25)" fill="#c47a4b" stroke="#4a3428" stroke-width="2"/><path d="M15 17l3-2M28 20l2 2" stroke="#7d4329" stroke-width="1.4" stroke-linecap="round"/>`,
    bag: `<path d="M11 18h26l-3 22a3 3 0 0 1-3 2.5H17a3 3 0 0 1-3-2.5L11 18Z" fill="#e9c27b" stroke="#4a3428" stroke-width="2"/><path d="M18 18v-3a6 6 0 0 1 12 0v3" fill="none" stroke="#4a3428" stroke-width="2"/><path d="M24 25v10M19 30l5 5 5-5" stroke="#7a4a2d" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    ice: `<rect x="13" y="13" width="22" height="22" rx="5" fill="#d9eff2" stroke="#4a3428" stroke-width="2"/><path d="M19 19l10 10M29 19 19 29" stroke="#fff" stroke-width="1.5" opacity=".75"/><path d="M9 39 39 9" stroke="#c2603f" stroke-width="3" stroke-linecap="round"/>`,
    butter: `<path d="M10 22h28v16H10V22Z" fill="#f4d77f" stroke="#4a3428" stroke-width="2"/><path d="M10 22l8-8h28l-8 8H10Z" fill="#ffeaa7" stroke="#4a3428" stroke-width="2"/><path d="M38 22l8-8v16l-8 8V22Z" fill="#e3bd58" stroke="#4a3428" stroke-width="2"/><path d="M15 30h13" stroke="#d6af4a" stroke-width="1.4" opacity=".7"/>`,
    milk: `<path d="M18 8h12l4 8v27a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V16l4-8Z" fill="#eef7fa" stroke="#4a3428" stroke-width="2"/><path d="M14 20h20" stroke="#4a3428" stroke-width="1.6"/><path d="M22 8h4v8h-4z" fill="#bcd9e0"/><path d="M20 28c2-3 6-3 8 0 2 3 0 7-4 8-4-1-6-5-4-8Z" fill="#9cc7d1"/>`,
  };
  function iconSVG(name) {
    return `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${ICONS[name] || ICONS.coffee}</svg>`;
  }

  /* ------------------------------------------------------------- avatars */
  function avatarSVG(key) {
    const a = D.AVATARS[key] || D.AVATARS.manuel;
    const uid = `av${++avatarSeq}`;
    const shirt = a.shirt || '#4E6E58';
    let hairBack = '';
    let hair = '';
    if (a.style === 'long') {
      hairBack = `<path d="M39 70c-5 30-2 56 9 78h64c11-22 14-48 9-78-9 11-20 14-41 14S48 81 39 70Z" fill="${a.hair}"/>`;
      hair = `<path d="M43 67c0-25 16-40 37-40s37 15 37 40c-7-13-17-19-29-21-12-2-31 3-45 21Z" fill="${a.hair}"/>`;
    } else if (a.style === 'bun') {
      hairBack = `<circle cx="80" cy="27" r="14" fill="${a.hair}"/>`;
      hair = `<path d="M43 67c0-25 16-40 37-40s37 15 37 40c-7-13-17-19-29-21-12-2-31 3-45 21Z" fill="${a.hair}"/>`;
    } else if (a.style === 'curly') {
      hairBack = `<g fill="${a.hair}"><circle cx="51" cy="51" r="13"/><circle cx="66" cy="40" r="14"/><circle cx="84" cy="38" r="14"/><circle cx="101" cy="46" r="13"/><circle cx="110" cy="60" r="11"/></g>`;
      hair = `<path d="M43 68c1-24 17-39 37-39s36 15 37 39c-8-12-19-18-31-19-13-1-30 3-43 19Z" fill="${a.hair}"/>`;
    } else if (a.style === 'cap') {
      hair = `<path d="M43 67c0-25 16-40 37-40s37 15 37 40c-7-13-17-19-29-21-12-2-31 3-45 21Z" fill="${a.hair}"/>`;
      hair += `<path d="M40 54c4-19 20-31 40-31s36 12 40 31H40Z" fill="#3d5a53"/><path d="M38 54h78c3 5-1 9-8 9H46c-7 0-11-4-8-9Z" fill="#2d4540"/><path d="M40 54h78" stroke="#55746b" stroke-width="1.5"/>`;
    } else {
      hair = `<path d="M43 67c0-25 16-40 37-40s37 15 37 40c-7-13-17-19-29-21-12-2-31 3-45 21Z" fill="${a.hair}"/>`;
    }
    const scarf = a.scarf ? `
      <path d="M37 78c0-34 18-52 43-52s43 18 43 52c-6-19-19-29-43-29S43 59 37 78Z" fill="${shirt}"/>
      <path d="M37 78c-1 12 2 21 8 25l11-20c-7-12-9-18-8-25l-11 20Z" fill="${shirt}" opacity=".92"/>
      <path d="M119 78c2 11 0 21-7 26l-11-20c6-11 8-19 7-26l11 20Z" fill="${shirt}" opacity=".92"/>
      <path d="M63 108c5 8 11 12 17 12s12-4 17-12" fill="none" stroke="${shirt}" stroke-width="5"/>` : '';
    const beard = a.beard ? `<path d="M48 78c2 22 14 37 32 37s30-15 32-37c-7 10-18 16-32 16s-25-6-32-16Z" fill="${a.hair}" opacity=".92"/>` : '';
    const glasses = a.glasses ? `<g fill="rgba(255,255,255,.18)" stroke="#3b2e26" stroke-width="2"><circle cx="66" cy="73" r="11"/><circle cx="94" cy="73" r="11"/><path d="M77 73h6M55 70l-7-3M105 70l7-3" fill="none"/></g>` : '';
    const earrings = a.earrings ? `<circle cx="45" cy="87" r="3.4" fill="#e0a63c" stroke="#a97620" stroke-width="1"/><circle cx="115" cy="87" r="3.4" fill="#e0a63c" stroke="#a97620" stroke-width="1"/>` : '';
    const apron = a.apron ? `<path d="M52 160v-40c0-9 12-14 28-14s28 5 28 14v40H52Z" fill="#f7eedb"/><path d="M61 110l-6-15M99 110l6-15" stroke="#f7eedb" stroke-width="6" stroke-linecap="round"/><path d="M62 142h36" stroke="#d8c5a6" stroke-width="1.5"/><path d="M72 130h16v16H72z" fill="none" stroke="#d8c5a6" stroke-width="1.2"/>` : '';
    const mouth = `<path d="M71 92c5 5 13 5 18 0" stroke="#7a3b32" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 160 160" role="img" aria-label="Klient">
      <defs>
        <clipPath id="${uid}"><circle cx="80" cy="80" r="79"/></clipPath>
        <linearGradient id="${uid}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9ebd1"/><stop offset="1" stop-color="#e7cca3"/></linearGradient>
      </defs>
      <g clip-path="url(#${uid})">
        <rect width="160" height="160" fill="url(#${uid}bg)"/>
        <g fill="#b78a57" opacity=".16"><circle cx="18" cy="20" r="2"/><circle cx="140" cy="30" r="2.4"/><circle cx="22" cy="137" r="2"/><circle cx="137" cy="128" r="1.7"/><circle cx="115" cy="17" r="1.5"/></g>
        <path d="M8 160c3-35 30-52 72-52s69 17 72 52Z" fill="${shirt}"/>
        ${apron}
        <path d="M69 105h22v25H69Z" fill="${a.skin}"/>
        <path d="M69 105h22v10H69Z" fill="#000" opacity=".08"/>
        ${hairBack}
        <ellipse cx="80" cy="73" rx="36" ry="42" fill="${a.skin}"/>
        <circle cx="45" cy="78" r="7.5" fill="${a.skin}"/><circle cx="115" cy="78" r="7.5" fill="${a.skin}"/>
        ${hair}
        ${scarf}
        ${beard}
        <g class="eyes">
          <ellipse cx="66" cy="74" rx="2.7" ry="3.2" fill="#2c241e"/>
          <ellipse cx="94" cy="74" rx="2.7" ry="3.2" fill="#2c241e"/>
        </g>
        <path d="M58 65c4-3 9-3 13-1M89 64c4-2 9-2 13 1" stroke="#4a3428" stroke-width="2" fill="none" stroke-linecap="round" opacity=".75"/>
        <path d="M80 73c-2 5-4 8-1 10" stroke="#7d4f3b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        ${glasses}
        ${mouth}
        <ellipse cx="57" cy="87" rx="6" ry="3" fill="#d97f72" opacity=".22"/>
        <ellipse cx="103" cy="87" rx="6" ry="3" fill="#d97f72" opacity=".22"/>
        ${earrings}
      </g>
    </svg>`;
  }

  /* ------------------------------------------------------------- rendering */
  function shift() { return D.SHIFTS[K.S.shiftIndex] || D.SHIFTS[0]; }

  function renderHUD(S) {
    refs.shiftName.textContent = S.mode === 'endless'
      ? 'Hora de ponta · sem fim'
      : `Turno ${S.shiftIndex + 1} · ${shift().label}`;
    if (S.mode === 'endless') {
      refs.dots.innerHTML = '';
    } else {
      const total = S.target || shift().target;
      refs.dots.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < S.served ? 'done' : ''}"></i>`).join('');
    }
    refs.coins.textContent = Number(S.coins || 0).toFixed(2).replace('.', ',');
    refs.hearts.innerHTML = Array.from({ length: S.heartsMax || 3 }, (_, i) => `<span class="${i < S.hearts ? '' : 'empty'}" aria-hidden="true">♥</span>`).join('');
    refs.hearts.setAttribute('aria-label', `Serca: ${S.hearts} z ${S.heartsMax || 3}`);
    if (S.streak >= 2) {
      refs.streakChip.hidden = false;
      refs.streakNum.textContent = S.streak;
    } else {
      refs.streakChip.hidden = true;
    }
  }

  function renderCustomer(S) {
    const c = S.customer;
    const hasCustomer = !!c && !['title', 'shiftIntro'].includes(S.phase);
    refs.customerLayer.hidden = !hasCustomer;
    refs.bubble.hidden = !hasCustomer;
    refs.sceneEmpty.hidden = hasCustomer;
    if (!hasCustomer) return;

    if (lastAvatar !== c.avatar) {
      refs.avatarSvg.innerHTML = avatarSVG(c.avatar);
      lastAvatar = c.avatar;
    }
    refs.customerName.textContent = c.name;
    refs.orderText.textContent = c.text;
    refs.translation.hidden = !S.hintShown;
    if (S.hintShown) {
      refs.translationPl.textContent = c.pl;
      refs.translationNote.textContent = c.lesson ? `${c.lesson.pt} — ${c.lesson.pl}` : '';
    }
    const pct = clamp((S.patience / Math.max(1, S.patienceMax)) * 100, 0, 100);
    refs.patienceFill.style.width = `${pct}%`;
    refs.patienceFill.parentElement.classList.toggle('low', S.patience <= 3);
    refs.patienceNum.textContent = Math.max(0, S.patience);
    const canHint = S.phase === 'playing' && !S.hintShown && S.patience > 1;
    refs.hintBtn.disabled = !canHint;
    refs.hintBtn.textContent = S.hintShown ? 'PL ✓' : 'PL';
    refs.hintBtn.setAttribute('aria-label', S.hintShown ? 'Tłumaczenie widoczne' : 'Pokaż tłumaczenie (kosztuje 1 cierpliwość)');
    refs.speakBtn.disabled = !CafeAudio.canSpeak();
  }

  function renderTray(S) {
    const lines = Object.entries(S.tray || {}).filter(([, qty]) => qty > 0);
    const total = lines.reduce((sum, [id, qty]) => sum + (D.byId[id]?.price || 0) * qty, 0);
    refs.trayTotal.textContent = money(total);
    refs.tableNo.textContent = `#${String((S.served || 0) + 1).padStart(2, '0')}`;
    refs.goalLine.innerHTML = S.mode === 'endless'
      ? '<span>Hora de ponta</span><b>∞</b>'
      : `<span>Cel zmiany</span><b>${S.served || 0}/${S.target} klientów</b>`;
    refs.trayEmpty.hidden = lines.length > 0 || (S.extras || []).length > 0;
    refs.trayLines.innerHTML = lines.map(([id, qty]) => {
      const item = D.byId[id];
      if (!item) return '';
      return `<div class="tray-line">
        <div class="qty">
          <button type="button" data-action="remove-${id}" data-ga-action="remove-${id}" aria-label="Usuń ${esc(item.pt)}">−</button>
          <b>${qty}</b>
          <button type="button" data-action="add-${id}" data-ga-action="add-${id}" aria-label="Dodaj ${esc(item.pt)}">+</button>
        </div>
        <div class="tray-name"><span class="pt" lang="pt-PT">${esc(item.pt)}</span><span class="pl">${esc(item.pl)}</span></div>
        <span class="line-price">${money(item.price * qty)}</span>
      </div>`;
    }).join('') + ((S.extras || []).length ? `<div class="tray-extra-row">${S.extras.map((id) => {
      const extra = D.extrasById[id];
      return extra ? `<span class="extra-tag">${esc(extra.pt)}<button type="button" data-action="extra-${extra.id}" data-ga-action="extra-${extra.id}" aria-label="Usuń ${esc(extra.pt)}">×</button></span>` : '';
    }).join('')}</div>` : '');
    const ready = lines.length > 0 || (S.extras || []).length > 0;
    refs.serveBtn.disabled = !(ready && S.phase === 'playing');
    refs.trayNote.textContent = S.customer?.extras?.includes('para_levar')
      ? '„Para levar” = na wynos'
      : S.customer?.extras?.includes('sem_acucar')
        ? '„Sem açúcar” = bez cukru'
        : '„Sem” = bez · „com” = z';
  }

  function buildMenu() {
    const cat = activeTab;
    const items = cat === 'extras' ? D.EXTRAS : D.MENU.filter((m) => m.cat === cat);
    refs.menuGrid.innerHTML = items.map((item) => {
      if (cat === 'extras') {
        return `<button class="menu-card extras-card" type="button" data-action="extra-${item.id}" data-ga-action="extra-${item.id}" data-extra="${item.id}">
          ${iconSVG(itemIconForExtra(item.id))}
          <span class="pt" lang="pt-PT">${esc(item.pt)}</span>
          <span class="pl">${esc(item.pl)}</span>
          <span class="tick" hidden>✓</span>
        </button>`;
      }
      return `<button class="menu-card" type="button" data-action="add-${item.id}" data-ga-action="add-${item.id}" data-item="${item.id}">
        ${iconSVG(item.icon)}
        <span class="pt" lang="pt-PT">${esc(item.pt)}</span>
        <span class="pl">${esc(item.pl)}</span>
        <span class="price">${money(item.price)}</span>
        <span class="badge" hidden></span>
      </button>`;
    }).join('');
    lastMenuBuild = cat;
    updateMenuState(K.S);
  }

  function itemIconForExtra(id) {
    return {
      sem_acucar: 'sugar', com_canela: 'cinnamon', para_levar: 'bag',
      sem_gelo: 'ice', com_manteiga: 'butter', sem_manteiga: 'butter', com_leite: 'milk',
    }[id] || 'sugar';
  }

  function updateMenuState(S) {
    if (lastMenuBuild !== activeTab) buildMenu();
    const playing = S.phase === 'playing';
    refs.menuGrid.classList.toggle('disabled', !playing);
    $$('.menu-card', refs.menuGrid).forEach((card) => {
      const itemId = card.dataset.item;
      const extraId = card.dataset.extra;
      if (itemId) {
        const qty = S.tray?.[itemId] || 0;
        const badge = card.querySelector('.badge');
        if (badge) { badge.hidden = qty <= 0; badge.textContent = qty; }
        card.classList.toggle('selected', qty > 0);
      }
      if (extraId) {
        const on = (S.extras || []).includes(extraId);
        card.classList.toggle('selected', on);
        const tick = card.querySelector('.tick');
        if (tick) tick.hidden = !on;
      }
    });
    $$('.tab').forEach((tab) => {
      const on = tab.dataset.tab === activeTab;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function starsMarkup(count) {
    return `<div class="stars">${[1, 2, 3].map((i) => `<span class="${i <= count ? 'on' : ''}">★</span>`).join('')}</div>`;
  }

  function reviewRow(r, i, prefix = '') {
    return `<div class="note-row">
      <button class="note-speak" type="button" data-speak-note="${i}" data-note-prefix="${prefix}" aria-label="Posłuchaj: ${esc(r.text)}">
        <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <div class="note-text"><span class="pt" lang="pt-PT">${esc(r.text)}</span><span class="pl">${esc(r.pl)}</span></div>
    </div>`;
  }

  function getAllReviews(S) {
    const seen = new Set();
    const out = [];
    const add = (r) => {
      if (!r) return;
      const key = `${r.customerId}|${r.text}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push(r);
    };
    (S.reviewsAll || []).forEach(add);
    (S.reviews || []).forEach(add);
    if (S.shiftResult?.reviews) S.shiftResult.reviews.forEach(add);
    return out;
  }

  function renderOverlay(S) {
    const phase = S.phase;
    const visible = ['title', 'shiftIntro', 'dialogue', 'result', 'shiftEnd', 'gameEnd'].includes(phase);
    refs.overlay.hidden = !visible;
    if (!visible) { refs.overlay.innerHTML = ''; lastFocusKey = phase; return; }
    let html = '';
    if (phase === 'title') html = titleCard();
    else if (phase === 'shiftIntro') html = introCard(S);
    else if (phase === 'dialogue') html = dialogueCard(S);
    else if (phase === 'result') html = resultCard(S);
    else if (phase === 'shiftEnd') html = shiftEndCard(S);
    else if (phase === 'gameEnd') html = gameEndCard(S);
    refs.overlay.innerHTML = html;

    if (phase === 'result' && S.result?.kind === 'success') spawnConfetti(`result-${S.served}-${S.shiftIndex}`);
    if (phase === 'shiftEnd' && S.shiftResult?.won) spawnConfetti(`shift-${S.shiftIndex}`);
    if (phase === 'gameEnd') {
      spawnConfetti(`final-${S.mode}-${S.served}-${S.endlessScore || 0}`);
      if (S.mode === 'endless') {
        const score = S.endlessScore || 0;
        if (score > getBest()) setBest(score);
      } else if (S.totalServed > getBest()) {
        setBest(S.totalServed);
      }
    }
    const focusKey = phase === 'dialogue'
      ? `dialogue:${S.dialogue?.disabled.length || 0}`
      : `${phase}:${S.result?.kind || ''}:${S.shiftResult?.won ?? ''}:${S.mode}:${S.endlessScore || 0}`;
    if (visible && lastFocusKey !== focusKey) {
      lastFocusKey = focusKey;
      requestAnimationFrame(() => {
        const focusable = phase === 'dialogue'
          ? (refs.overlay.querySelector('.answer:not(.disabled)') || refs.overlay.querySelector('button'))
          : (refs.overlay.querySelector('[data-autofocus]') || refs.overlay.querySelector('button'));
        if (focusable) focusable.focus({ preventScroll: true });
      });
    }
  }

  function spawnConfetti(key) {
    if (lastConfetti === key) return;
    lastConfetti = key;
    const layer = refs.overlay.querySelector('.confetti');
    if (!layer) return;
    const colors = ['#e0a63c', '#c2603f', '#2f6b8a', '#72855c', '#e7c28a', '#f8eedb'];
    let html = '';
    for (let i = 0; i < 44; i++) {
      const left = Math.random() * 100;
      const delay = Math.random() * .5;
      const rot = Math.random() * 180;
      const color = colors[i % colors.length];
      html += `<i style="left:${left}%;background:${color};animation-delay:${delay}s;transform:rotate(${rot}deg)"></i>`;
    }
    layer.innerHTML = html;
  }

  function titleCard() {
    const best = getBest();
    return `<div class="card title-card" role="dialog" aria-modal="true" aria-labelledby="titleH">
      <span class="kicker">Game-Anything · português europeu · A2</span>
      <h1 id="titleH">Café <em>da</em> Esquina</h1>
      <p class="lead">Pierwszy tydzień pracy w małej kawiarni w Alfamie. <b>Klienci mówią po portugalsku</b> — musisz zrozumieć zamówienie, przygotować tacę i odpowiedzieć. Błędy kosztują cierpliwość; gdy spadnie do zera, tracisz serce.</p>
      <div class="feature-row">
        <div class="feature"><b>Słuchaj</b><p>Prawdziwe zdania po portugalsku, z wymową i tłumaczeniem na życzenie.</p></div>
        <div class="feature"><b>Wybieraj</b><p>Produkty, ilości i dodatki: „sem açúcar”, „para levar”, „com canela”.</p></div>
        <div class="feature"><b>Odpowiadaj</b><p>Gramatyka w praktyce: ser / estar / ter, rodzaj, liczba i formy grzecznościowe.</p></div>
      </div>
      <div class="title-actions">
        <button class="btn" type="button" data-action="start" data-ga-action="start" data-autofocus>Zacznij zmianę <span aria-hidden="true">→</span></button>
        <button class="btn secondary" type="button" data-open-help>Jak grać</button>
        <button class="btn ghost" type="button" data-action="endless" data-ga-action="endless">Hora de ponta <span aria-hidden="true">∞</span></button>
      </div>
      <div class="title-meta">
        <span>3 zmiany</span><span class="dot"></span><span>ok. 12–18 min</span><span class="dot"></span><span>poziom A2</span>
        ${best ? `<span class="dot"></span><span class="best-line">Rekord: <b>${best} ${best === 1 ? 'klient' : 'klientów'}</b></span>` : ''}
      </div>
    </div>`;
  }

  function introCard(S) {
    const sh = shift();
    return `<div class="card intro-card" role="dialog" aria-modal="true" aria-labelledby="introH">
      <span class="kicker">Turno ${S.shiftIndex + 1} · ${esc(sh.time)}</span>
      <h2 id="introH">${esc(sh.label)} <span class="muted" style="font-size:15px;font-family:var(--ui);font-weight:500">· ${esc(sh.pl)}</span></h2>
      <div class="boss-row" style="margin-top:14px">
        <div class="boss-avatar">${avatarSVG('amelia')}</div>
        <div>
          <p class="quote-pt" lang="pt-PT">„${esc(sh.intro.pt)}”</p>
          <p class="quote-pl">${esc(sh.intro.pl)}</p>
        </div>
      </div>
      <div class="shift-strip">
        <span class="shift-pill">Cel: <b>${sh.target} klientów</b></span>
        <span class="shift-pill">Cierpliwość: <b>${sh.patience}</b></span>
        <span class="shift-pill">Serca: <b>3</b></span>
      </div>
      <div class="intro-actions">
        <button class="btn" type="button" data-action="begin" data-ga-action="begin" data-autofocus>Abrir o café <span aria-hidden="true">→</span></button>
        <button class="btn secondary" type="button" data-open-help>Jak grać</button>
      </div>
    </div>`;
  }

  function dialogueCard(S) {
    const d = S.dialogue;
    if (!d) return '';
    const c = S.customer;
    return `<div class="card dialogue-card" role="dialog" aria-modal="true" aria-labelledby="dlgH">
      <div class="dialogue-top">
        <div class="mini-avatar">${c ? avatarSVG(c.avatar) : ''}</div>
        <div style="min-width:0">
          <span class="eyebrow">Pergunta do cliente</span>
          <h2 id="dlgH" style="font-size:19px;margin:0">${c ? esc(c.name) : ''}</h2>
        </div>
        <div style="margin-left:auto;display:flex;gap:5px">
          <button class="mini-btn" type="button" data-speak-question aria-label="Posłuchaj pytania">
            <svg viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </button>
          <button class="mini-btn hint" type="button" data-action="hint" data-ga-action="hint" ${S.hintShown || S.patience <= 1 ? 'disabled' : ''}>PL</button>
        </div>
      </div>
      <p class="dialogue-question" lang="pt-PT">${esc(d.ask.pt)}</p>
      ${S.hintShown ? `<p class="dialogue-pl">${esc(d.ask.pl)}</p>` : ''}
      <div class="answers">
        ${d.ask.options.map((o, i) => `
          <button class="answer ${d.disabled.includes(i) ? 'disabled' : ''}" type="button" data-action="say-${i}" data-ga-action="say-${i}" ${d.disabled.includes(i) ? 'disabled' : ''} ${i === 0 ? 'data-autofocus' : ''}>
            <span class="key">${String.fromCharCode(65 + i)}</span>
            <span lang="pt-PT">${esc(o.pt)}${d.disabled.includes(i) ? `<span class="answer-pl">${esc(o.pl)}</span>` : ''}</span>
          </button>`).join('')}
      </div>
      ${d.feedback ? `<div class="ask-feedback"><b>Jeszcze nie. ${esc(d.feedback.option.pl)}</b>${esc(d.feedback.option.why)}</div>` : ''}
      <div class="dialogue-foot">
        <div class="patience-mini"><span>Paciência</span><div class="patience-bar ${S.patience <= 3 ? 'low' : ''}"><i style="width:${clamp(S.patience / Math.max(1, S.patienceMax) * 100, 0, 100)}%"></i></div><b>${Math.max(0, S.patience)}</b></div>
        <span class="muted" style="font-size:10px">${d.disabled.length ? 'Spróbuj innej odpowiedzi.' : 'Wybierz odpowiedź po portugalsku.'}</span>
      </div>
    </div>`;
  }

  function resultCard(S) {
    const r = S.result;
    if (!r) return '';
    const c = S.customer;
    if (r.kind === 'success') {
      const items = Object.entries(c?.items || {});
      return `<div class="card result-card" role="dialog" aria-modal="true" aria-labelledby="resH">
        <div class="confetti" aria-hidden="true"></div>
        <div class="result-head">
          <div class="result-icon">✓</div>
          <div><span class="eyebrow">Pedido servido</span><h2 id="resH">Bom trabalho!</h2><p class="result-sub">${esc(c?.name || '')} · ${esc(c?.thanks || 'Obrigado!')}</p></div>
        </div>
        <div class="result-quote"><span lang="pt-PT">„${esc(r.orderText)}”</span><br><span class="muted" style="font-size:11px">${esc(r.orderPl)}</span></div>
        ${r.answer ? `<p class="result-sub" style="margin-top:9px"><b lang="pt-PT">„${esc(r.answer.pt)}”</b><br>${esc(r.answer.pl)}</p>` : ''}
        <div class="summary-list">
          ${items.map(([id, qty]) => {
            const item = D.byId[id];
            return `<div class="summary-line"><span>${qty} × ${esc(item?.pt || id)}</span><b>${money((item?.price || 0) * qty)}</b></div>`;
          }).join('')}
          ${(c?.extras || []).map((id) => {
            const extra = D.extrasById[id];
            return extra ? `<div class="summary-line"><span>+ ${esc(extra.pt)}</span><b>w cenie</b></div>` : '';
          }).join('')}
        </div>
        <div class="money-row"><span>Napiwek</span><b>+ ${money(r.tip)}</b></div>
        <div class="money-row total"><span>Zarobione</span><b>${money(r.earned)}</b></div>
        <div class="lesson-box"><b>${esc(r.lesson?.pt || '')}</b><p>${esc(r.lesson?.pl || '')}</p></div>
        <div class="result-actions">
          <button class="btn" type="button" data-action="next" data-ga-action="next" data-autofocus>${S.served >= S.target && S.mode !== 'endless' ? 'Fechar o turno' : 'Próximo cliente'} <span aria-hidden="true">→</span></button>
          <button class="btn secondary" type="button" data-open-notebook>Caderno</button>
        </div>
      </div>`;
    }
    if (r.kind === 'wrong') {
      const copy = {
        missing: ['Falta alguma coisa…', 'Brakuje czegoś…', 'Sprawdź, czy dodałaś wszystkie produkty i dodatki. Klient nie zamówił tego, co jest na tacy.'],
        extra: ['Não pedi isto…', 'Nie zamawiałem tego…', 'Na tacy jest coś, czego nie ma w zamówieniu. Usuń zbędny produkt lub dodatek.'],
        mixed: ['Não é bem isso…', 'To nie do końca to…', 'Porównaj uważnie zamówienie z tacą — produkt, ilość i dodatki.'],
      }[r.relation] || ['Não é bem isso…', 'To nie do końca to…', ''];
      return `<div class="card result-card bad" role="dialog" aria-modal="true" aria-labelledby="resH">
        <div class="result-head">
          <div class="result-icon">!</div>
          <div><span class="eyebrow">Quase</span><h2 id="resH">${copy[0]}</h2><p class="result-sub">${copy[1]}</p></div>
        </div>
        <p class="result-quote">${esc(copy[2])}</p>
        <p class="result-sub" style="margin-top:8px">Serce tracisz dopiero wtedy, gdy cierpliwość spadnie do zera.</p>
        <div class="money-row"><span>Stracona cierpliwość</span><b>−3</b></div>
        <div class="money-row"><span>Serca</span><b>${S.hearts} / ${S.heartsMax}</b></div>
        <div class="result-actions">
          <button class="btn" type="button" data-action="retry" data-ga-action="retry" data-autofocus>Popraw tacę <span aria-hidden="true">→</span></button>
        </div>
      </div>`;
    }
    return `<div class="card result-card walkout" role="dialog" aria-modal="true" aria-labelledby="resH">
      <div class="result-head">
        <div class="result-icon">×</div>
        <div><span class="eyebrow">Cliente impaciente</span><h2 id="resH">Foi-se embora…</h2><p class="result-sub">Klient stracił cierpliwość i wyszedł.</p></div>
      </div>
      <div class="money-row"><span>Stracone serce</span><b>−1</b></div>
      <div class="money-row"><span>Zostało serc</span><b>${S.hearts} / ${S.heartsMax}</b></div>
      <p class="result-quote">${S.hearts > 0 ? 'Dona Amélia wzdycha. Następny klient czeka.' : 'Dona Amélia zdejmuje fartuch. Ta zmiana się skończyła.'}</p>
      <div class="result-actions">
        <button class="btn" type="button" data-action="next" data-ga-action="next" data-autofocus>${S.hearts > 0 ? 'Dalej' : 'Fim do turno'} <span aria-hidden="true">→</span></button>
      </div>
    </div>`;
  }

  function shiftEndCard(S) {
    const r = S.shiftResult;
    if (!r) return '';
    const reviews = r.reviews || [];
    const title = r.won ? 'Turno concluído!' : 'Turno perdido…';
    const sub = r.won
      ? `Dona Amélia uśmiecha się. ${r.stars === 3 ? 'Perfeito!' : r.stars === 2 ? 'Bom trabalho.' : 'Uff, było blisko.'}`
      : 'Za dużo straconych serc. Dona Amélia daje ci jeszcze jedną szansę.';
    return `<div class="card end-card" role="dialog" aria-modal="true" aria-labelledby="endH">
      ${r.won ? '<div class="confetti" aria-hidden="true"></div>' : ''}
      <span class="kicker">${esc(r.labelPl || r.label)} · ${esc(r.won ? 'resultado' : 'conta final')}</span>
      <h2 id="endH" class="end-title">${title}</h2>
      <p class="end-sub">${sub}</p>
      ${starsMarkup(r.won ? r.stars : 0)}
      <div class="stat-grid">
        <div class="stat"><b>${r.served}/${r.target}</b><span>klienci</span></div>
        <div class="stat"><b>${r.mistakes}</b><span>błędy</span></div>
        <div class="stat"><b>${money(r.coins)}</b><span>utarg</span></div>
        <div class="stat"><b>${r.bestStreak}</b><span>seria</span></div>
      </div>
      <div class="notebook-mini">
        <h3>Caderno · zapisane zdania</h3>
        <div class="note-list">${reviews.length ? reviews.map((review, i) => reviewRow(review, i, 'shift')).join('') : '<p class="muted" style="font-size:11px;margin:0">Brak zapisanych zamówień w tej zmianie.</p>'}</div>
      </div>
      <div class="end-actions">
        ${r.won && r.hasNext ? `<button class="btn" type="button" data-action="next-shift" data-ga-action="next-shift" data-autofocus>Następna zmiana <span aria-hidden="true">→</span></button>` : ''}
        ${r.won && !r.hasNext ? `<button class="btn" type="button" data-action="finish" data-ga-action="finish" data-autofocus>Zakończ tydzień <span aria-hidden="true">→</span></button>` : ''}
        ${!r.won ? `<button class="btn" type="button" data-action="retry-shift" data-ga-action="retry-shift" data-autofocus>Spróbuj jeszcze raz <span aria-hidden="true">→</span></button>` : ''}
        <button class="btn secondary" type="button" data-open-notebook>Caderno</button>
        <button class="btn ghost" type="button" data-action="play-again" data-ga-action="play-again">Od nowa</button>
      </div>
    </div>`;
  }

  function gameEndCard(S) {
    const all = getAllReviews(S);
    if (S.mode === 'endless') {
      const best = getBest();
      return `<div class="card final-card" role="dialog" aria-modal="true" aria-labelledby="finH">
        <div class="confetti" aria-hidden="true"></div>
        <div class="result-icon">★</div>
        <span class="kicker">Hora de ponta</span>
        <h2 id="finH">Fim do serviço!</h2>
        <p class="lead" style="max-width:42ch">Klienci nie dali ci spokoju, ale zapracowałaś na <b>${S.endlessScore || S.served} ${(S.endlessScore || S.served) === 1 ? 'klienta' : 'klientów'}</b>. Rekord: <b>${Math.max(best, S.endlessScore || 0)}</b>.</p>
        <div class="stat-grid">
          <div class="stat"><b>${S.endlessScore || S.served}</b><span>klienci</span></div>
          <div class="stat"><b>${money(S.coins)}</b><span>utarg</span></div>
          <div class="stat"><b>${S.mistakes}</b><span>błędy</span></div>
          <div class="stat"><b>${S.bestStreak}</b><span>seria</span></div>
        </div>
        <div class="final-stars">★ ${Math.max(best, S.endlessScore || 0)}</div>
        <div class="end-actions">
          <button class="btn" type="button" data-restart-endless data-autofocus>Jeszcze raz <span aria-hidden="true">→</span></button>
          <button class="btn secondary" type="button" data-restart-campaign>Kampania</button>
          <button class="btn secondary" type="button" data-open-notebook>Caderno</button>
        </div>
      </div>`;
    }
    return `<div class="card final-card" role="dialog" aria-modal="true" aria-labelledby="finH">
      <div class="confetti" aria-hidden="true"></div>
      <div class="result-icon">★</div>
      <span class="kicker">Fim da semana</span>
      <h2 id="finH">Parabéns, Ana!</h2>
      <p class="lead" style="max-width:45ch">Przetrwałaś cały tydzień w Café da Esquina. Dona Amélia mówi, że masz talent — i że jutro znowu otwieramy o ósmej.</p>
      <div class="final-stars">${'★'.repeat(S.stars)}${'☆'.repeat(Math.max(0, 9 - S.stars))}</div>
      <div class="stat-grid">
        <div class="stat"><b>${S.totalServed}</b><span>klienci</span></div>
        <div class="stat"><b>${money(S.totalCoins)}</b><span>utarg</span></div>
        <div class="stat"><b>${S.totalMistakes}</b><span>błędy</span></div>
        <div class="stat"><b>${S.stars}/9</b><span>gwiazdki</span></div>
      </div>
      <div class="notebook-mini">
        <h3>Caderno · wszystkie zamówienia</h3>
        <div class="note-list">${all.length ? all.map((review, i) => reviewRow(review, i, 'all')).join('') : '<p class="muted" style="font-size:11px;margin:0">Caderno jest jeszcze pusty.</p>'}</div>
      </div>
      <div class="end-actions">
        <button class="btn" type="button" data-restart-campaign data-autofocus>Zagraj jeszcze raz <span aria-hidden="true">→</span></button>
        <button class="btn secondary" type="button" data-restart-endless>Hora de ponta</button>
        <button class="btn secondary" type="button" data-open-notebook>Caderno</button>
      </div>
    </div>`;
  }

  /* ---------------------------------------------------------- notebook/help */
  function renderNotebook() {
    const S = K.S;
    const all = getAllReviews(S);
    refs.notebookList.innerHTML = all.length
      ? all.map((review, i) => reviewRow(review, i, 'book')).join('')
      : '<div class="notebook-empty">Jeszcze nic tu nie ma. Obsłuż pierwszego klienta, a jego zamówienie wyląduje w caderno.</div>';
  }
  function openNotebook() {
    renderNotebook();
    refs.notebook.hidden = false;
    requestAnimationFrame(() => refs.notebook.querySelector('[data-close-notebook]')?.focus());
  }
  function closeNotebook() {
    refs.notebook.hidden = true;
    refs.notebookBtn.focus();
  }
  function openHelp() {
    refs.help.hidden = false;
    requestAnimationFrame(() => refs.help.querySelector('[data-close-help]')?.focus());
  }
  function closeHelp() {
    refs.help.hidden = true;
    refs.overlay.querySelector('[data-open-help]')?.focus();
  }

  /* ------------------------------------------------------------- events/sfx */
  function playEvents() {
    const S = K.S;
    const events = S.events || [];
    for (const e of events) {
      if (e.kind === 'add') CafeAudio.add();
      else if (e.kind === 'remove') CafeAudio.remove();
      else if (e.kind === 'extra') CafeAudio.add();
      else if (e.kind === 'hint') CafeAudio.hint();
      else if (e.kind === 'customer') CafeAudio.customer();
      else if (e.kind === 'served') { CafeAudio.ok(); setTimeout(() => CafeAudio.coin(), 380); }
      else if (e.kind === 'wrong') { CafeAudio.err(); flashScene('shake'); }
      else if (e.kind === 'sayWrong') CafeAudio.err();
      else if (e.kind === 'walkout') CafeAudio.walkout();
      else if (e.kind === 'dialogue') CafeAudio.customer();
      else if (e.kind === 'shiftEnd') CafeAudio.level();
      else if (e.kind === 'gameEnd') CafeAudio.level();
    }
    const live = events.map((e) => {
      if (e.kind === 'served') return 'Zamówienie podane.';
      if (e.kind === 'wrong') return 'Zamówienie nie zgadza się.';
      if (e.kind === 'walkout') return 'Klient wyszedł.';
      if (e.kind === 'hint') return 'Pokazano tłumaczenie.';
      if (e.kind === 'shiftEnd') return 'Koniec zmiany.';
      return '';
    }).filter(Boolean).join(' ');
    if (live) refs.live.textContent = live;
  }

  function flashScene(cls) {
    refs.scene.classList.remove(cls);
    void refs.scene.offsetWidth;
    refs.scene.classList.add(cls);
    setTimeout(() => refs.scene.classList.remove(cls), 500);
  }

  function displayStamp() {
    refs.stamp.classList.remove('show');
    void refs.stamp.offsetWidth;
    refs.stamp.classList.add('show');
    setTimeout(() => refs.stamp.classList.remove('show'), 900);
  }

  /* ------------------------------------------------------------------ render */
  function render() {
    const S = K.S;
    renderHUD(S);
    renderCustomer(S);
    renderTray(S);
    updateMenuState(S);
    renderOverlay(S);
    if (lastCustomerId !== (S.customer?.id || null)) {
      lastCustomerId = S.customer?.id || null;
      if (stageOnCustomerChange(S)) { /* handled below */ }
    }
    if (S.phase === 'result' && S.result?.kind === 'success') displayStamp();
  }

  function stageOnCustomerChange(S) {
    if (S.customer) {
      refs.bubble.style.animation = 'none';
      void refs.bubble.offsetWidth;
      refs.bubble.style.animation = '';
      refs.customerLayer.style.animation = 'none';
      void refs.customerLayer.offsetWidth;
      refs.customerLayer.style.animation = '';
    }
    return false;
  }

  function renderAll() {
    buildMenu();
    render();
  }

  function dispatch(action) {
    if (!action) return;
    const before = K.S.phase;
    const ok = K.api.step(action);
    if (!ok) return;
    playEvents();
    render();
    if (before !== K.S.phase) window.scrollTo(0, 0);
  }

  function restartToTitle() {
    const newSeed = ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) || 1;
    K.api.reset(newSeed);
    lastAvatar = null;
    lastCustomerId = null;
    lastConfetti = null;
    lastFocusKey = null;
    buildMenu();
    render();
  }

  function startEndless() {
    K.api.reset(((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) || 1);
    lastAvatar = null;
    lastCustomerId = null;
    lastConfetti = null;
    lastFocusKey = null;
    const ok = K.api.step('endless');
    if (ok) playEvents();
    buildMenu();
    render();
  }

  /* -------------------------------------------------------------- listeners */
  document.addEventListener('click', (e) => {
    const closeNotebookBtn = e.target.closest('[data-close-notebook]');
    if (closeNotebookBtn) { closeNotebook(); return; }
    const closeHelpBtn = e.target.closest('[data-close-help]');
    if (closeHelpBtn) { closeHelp(); return; }
    if (e.target.closest('[data-open-notebook]')) { openNotebook(); return; }
    if (e.target.closest('[data-open-help]')) { openHelp(); return; }
    if (e.target.closest('[data-close-notebook]')) { closeNotebook(); return; }
    if (e.target.closest('[data-restart-campaign]')) { restartToTitle(); return; }
    if (e.target.closest('[data-restart-endless]')) { startEndless(); return; }

    const tab = e.target.closest('[data-tab]');
    if (tab) {
      activeTab = tab.dataset.tab;
      buildMenu();
      CafeAudio.click();
      return;
    }

    const speakOrder = e.target.closest('[data-speak-order]');
    if (speakOrder) {
      const c = K.S.customer;
      if (c) CafeAudio.speak(c.text);
      return;
    }
    const speakQuestion = e.target.closest('[data-speak-question]');
    if (speakQuestion) {
      const ask = K.S.dialogue?.ask;
      if (ask) CafeAudio.speak(ask.pt);
      return;
    }
    const speakNote = e.target.closest('[data-speak-note]');
    if (speakNote) {
      const index = Number(speakNote.dataset.speakNote);
      const prefix = speakNote.dataset.notePrefix;
      const list = prefix === 'shift' ? (K.S.shiftResult?.reviews || []) : getAllReviews(K.S);
      if (list[index]) CafeAudio.speak(list[index].text);
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      e.preventDefault();
      dispatch(actionEl.dataset.action);
    }
  });

  refs.muteBtn.addEventListener('click', () => {
    const muted = CafeAudio.toggle();
    refs.muteBtn.classList.toggle('muted', muted);
    refs.muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    refs.muteBtn.setAttribute('aria-label', muted ? 'Włącz dźwięk' : 'Wycisz dźwięk');
    if (!muted) CafeAudio.click();
  });

  refs.notebookBtn.addEventListener('click', openNotebook);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!refs.notebook.hidden) { closeNotebook(); return; }
      if (!refs.help.hidden) { closeHelp(); return; }
    }
    if (K.S.phase === 'dialogue' && /^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const idx = Number(e.key) - 1;
      const option = K.S.dialogue?.ask?.options?.[idx];
      if (option && !K.S.dialogue.disabled.includes(idx)) dispatch(`say-${idx}`);
    }
  });

  /* -------------------------------------------------------------------- init */
  if (CafeAudio.muted) refs.muteBtn.classList.add('muted');
  refs.muteBtn.setAttribute('aria-pressed', CafeAudio.muted ? 'true' : 'false');
  buildMenu();
  render();
  window.__CAFE_RENDER__ = render;
})();
