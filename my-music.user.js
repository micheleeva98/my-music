// ==UserScript==
// @name         My Music
// @namespace    my-music
// @version      0.4.0
// @description  A dark, full-screen interface on top of YouTube Music
// @match        https://music.youtube.com/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==

// Draws its own screens. Login, data, queue and sound stay with the YouTube Music page underneath.
function myMusic() {
  'use strict';
  const VERSION = '0.4.0';
  if (document.documentElement.hasAttribute('data-my-music')) return; // already running
  document.documentElement.setAttribute('data-my-music', VERSION);

  // ---------- small helpers ----------
  const $ = (sel, from = document) => from.querySelector(sel);
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f);
      else if (k in n && k !== 'style') n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
    return n;
  }
  const SVG = 'http://www.w3.org/2000/svg';
  const ICONS = {
    home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3Z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l5 5', library: 'M4 5v14M9 5v14M14 5l5 14',
    history: 'M12 7v5l3 2M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4',
    options: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z',
    back: 'M15 5l-7 7 7 7', down: 'M5 9l7 7 7-7', play: 'M7 4l13 8-13 8Z', pause: 'M8 5v14M16 5v14', next: 'M5 5l10 7-10 7ZM19 5v14', prev: 'M19 5 9 12l10 7ZM5 5v14',
    shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3', repeat: 'M4 11V7h15M16 4l3 3-3 3M20 13v4H5M8 20l-3-3 3-3',
    heart: 'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20Z',
  };
  function icon(name, size = 22) {
    const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
    p.setAttribute('d', ICONS[name]);
    s.append(p);
    return s;
  }
  const iconButton = (name, label, run, cls = '', size) => el('button', { type: 'button', className: 'ib ' + cls, 'aria-label': label, on: { click: run } }, icon(name, size));
  const time = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };

  // ---------- reading YouTube Music's data ----------
  const text = (t) => (!t ? '' : t.simpleText || (t.runs || []).map((r) => r.text).join(''));
  // Every object found under one of these keys, in page order, without descending into a match.
  function find(node, keys, out = []) {
    if (Array.isArray(node)) node.forEach((n) => find(n, keys, out));
    else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (keys.includes(k)) out.push([k, v]); else if (typeof v === 'object') find(v, keys, out);
      }
    }
    return out;
  }
  const first = (node, key) => (find(node, [key])[0] || [])[1];
  function cover(node, size = 544) {
    const list = first(node, 'thumbnails') || [];
    const url = list.length ? list[list.length - 1].url : '';
    return /^(https:)?\/\//.test(url) ? url.replace(/=w\d+-h\d+/, `=w${size}-h${size}`).replace(/=s\d+/, `=s${size}`) : '';
  }
  const playable = (ep) => !!ep && !!(ep.watchEndpoint || ep.watchPlaylistEndpoint);
  function item(kind, r) {
    if (kind === 'musicTwoRowItemRenderer') {
      const ep = r.navigationEndpoint;
      return { title: text(r.title), sub: text(r.subtitle), img: r.thumbnailRenderer, ep, round: /CIRCLE/.test(JSON.stringify(r.thumbnailRenderer || '').slice(-200)) };
    }
    if (kind === 'musicResponsiveListItemRenderer') {
      const cols = (r.flexColumns || []).map((c) => (c.musicResponsiveListItemFlexColumnRenderer || {}).text);
      const play = (first(r.overlay, 'musicPlayButtonRenderer') || {}).playNavigationEndpoint;
      const run = ((cols[0] || {}).runs || []).map((x) => x.navigationEndpoint).find(Boolean);
      const id = (r.playlistItemData || {}).videoId;
      const song = [run, r.navigationEndpoint, play].find((e) => e && e.watchEndpoint) || (id && { watchEndpoint: { videoId: id } });
      // "Artist • 51M plays • Album": the play count only gets in the way
      const sub = cols.slice(1).map(text).filter(Boolean).join(' • ').split(' • ').filter((x) => !/^[\d.,]+\s?[KMB]?\s+(plays|views)$/i.test(x.trim())).join(' • ');
      return { title: text(cols[0]), sub, img: r.thumbnail, ep: song || r.navigationEndpoint || run || play, length: text(((r.fixedColumns || [])[0] || {}).musicResponsiveListItemFixedColumnRenderer?.text) };
    }
    if (kind === 'musicMultiRowListItemRenderer') return { title: text(r.title), sub: text(r.subtitle), img: r.thumbnail, ep: r.onTap }; // podcast episodes
    return null;
  }
  const ITEMS = ['musicTwoRowItemRenderer', 'musicResponsiveListItemRenderer', 'musicMultiRowListItemRenderer'];
  const items = (node) => find(node, ITEMS).map(([k, v]) => item(k, v)).filter((i) => i.title && i.ep);
  const SECTIONS = ['musicCarouselShelfRenderer', 'musicImmersiveCarouselShelfRenderer', 'musicShelfRenderer', 'musicPlaylistShelfRenderer', 'gridRenderer', 'musicCardShelfRenderer', 'itemSectionRenderer'];
  function sections(data) {
    const out = [];
    for (const [k, s] of find(data.contents || data.continuationContents || data, SECTIONS)) {
      if (k === 'itemSectionRenderer') { // may wrap other sections, or hold single results
        const inner = find(s, SECTIONS.slice(0, -1));
        if (inner.length) { out.push(...sections({ contents: s.contents })); continue; }
      }
      const list = items(s.contents || s.items || s);
      if (k === 'musicCardShelfRenderer' && s.onTap) list.unshift({ title: text(s.title), sub: text(s.subtitle), img: s.thumbnail, ep: s.onTap });
      const header = s.header ? find(s.header, ['title']).map(([, t]) => text(t)).find(Boolean) : '';
      if (list.length) out.push({ title: header || text(s.title), list, cards: /Carousel|grid/i.test(k) });
    }
    // search returns one section per result: join them
    return out.reduce((a, s) => { const l = a[a.length - 1]; if (l && !s.title && !l.title && l.cards === s.cards) l.list.push(...s.list); else a.push(s); return a; }, []);
  }
  // Where to continue: the rest of a long song list first, then further shelves.
  const more = (data) => [...find(data, ['continuationCommand']).map(([, c]) => c.token), ...find(data, ['nextContinuationData']).map(([, c]) => c.continuation)].filter(Boolean);
  const chips = (data) => find(data, ['chipCloudChipRenderer']).map(([, c]) => ({ title: text(c.text), ep: c.navigationEndpoint, on: c.isSelected })).filter((c) => c.title && c.ep);

  const app = () => $('ytmusic-app');
  // Short facts for a screenshot when something fails.
  const state = () => { const a = app(); return [VERSION, window.ytcfg ? 'page access' : 'NO page access', a ? (a.networkManager ? 'data' : 'no data layer') : 'no app', document.readyState, navigator.onLine ? 'online' : 'offline'].join(', '); };
  const within = (ms, promise) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error(`YouTube Music did not answer. Details: ${state()}`)), ms))]);
  function ready() {
    return new Promise((resolve, reject) => {
      const t0 = Date.now();
      (function look() {
        const a = app();
        if (a && a.networkManager && typeof a.networkManager.fetch === 'function') resolve(a.networkManager);
        else if (Date.now() - t0 > 15000) reject(new Error(`YouTube Music did not start. Details: ${state()}`));
        else setTimeout(look, 100);
      })();
    });
  }
  async function api(path, body) {
    const net = await ready();
    const ask = () => within(20000, Promise.resolve(net.fetch(path, body)));
    // YouTube now and then refuses a request and takes it the second time. Its error carries no message.
    const data = await ask().catch(async (e) => {
      if (e instanceof Error) throw e;
      await new Promise((r) => setTimeout(r, 1200));
      return ask().catch((x) => { throw x instanceof Error ? x : new Error(`YouTube Music refused the request. Try again in a moment. Details: ${state()}`); });
    });
    if (!data || data.error) throw new Error('YouTube Music returned no data.');
    return data;
  }

  // ---------- controlling the player underneath ----------
  const mp = () => document.getElementById('movie_player');
  const call = (name, ...args) => { const p = mp(); try { return p && typeof p[name] === 'function' ? p[name](...args) : undefined; } catch (e) { return undefined; } };
  const navigate = (endpoint) => document.dispatchEvent(new CustomEvent('yt-navigate', { bubbles: true, composed: true, detail: { endpoint } }));
  const press = (sel) => { const n = $('ytmusic-player-controls ' + sel) || $('ytmusic-player-bar ' + sel); if (n) (n.querySelector('button') || n).click(); };
  const queueNodes = () => [...document.querySelectorAll('ytmusic-player-queue ytmusic-player-queue-item')].filter((n) => n.data);
  function queue() {
    return queueNodes().map((node) => {
      const d = node.data;
      return { node, title: text(d.title), sub: text(d.shortBylineText || d.longBylineText), img: d.thumbnail, length: text(d.lengthText), id: d.videoId || ((d.navigationEndpoint || {}).watchEndpoint || {}).videoId, on: d.selected || node.hasAttribute('selected') };
    });
  }
  const known = {}; // cover and names of what was tapped, by video id
  function current() {
    const d = call('getVideoData') || {}, id = d.video_id;
    if (!id) return null;
    const q = queue().find((x) => x.id === id);
    if (q) known[id] = { title: q.title, sub: q.sub, img: cover(q.img) };
    const k = known[id] || {};
    return { id, title: k.title || d.title || '', sub: k.sub || d.author || '', img: k.img || `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg` };
  }

  // ---------- look ----------
  const CSS = `
:host { all: initial; }
* { box-sizing: border-box; margin: 0; -webkit-tap-highlight-color: transparent; }
#root { --bg: #0b0c0f; --fg: #f3f3f0; --dim: #c9cac8; --hot: #ffd166; --panel: #22252b; --top: env(safe-area-inset-top, 0px); --bot: max(0px, calc(env(safe-area-inset-bottom, 0px) - 12px)); --nav: calc(58px + var(--bot));
  position: fixed; inset: 0; z-index: 2147483000; background: var(--bg); color: var(--fg); font: 15px/20px Archivo, -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; user-select: none; -webkit-user-select: none; }
button, input { font: inherit; color: inherit; border: 0; background: none; padding: 0; }
button { cursor: pointer; text-align: left; touch-action: manipulation; }
button:focus-visible, input:focus-visible { outline: 2px solid var(--hot); outline-offset: 2px; }
.ib { width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 22px; }
img { display: block; object-fit: cover; background: var(--panel); }
#view { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: var(--top) 0 calc(var(--nav) + 24px); }
#root.has-song #view { padding-bottom: calc(var(--nav) + 88px); }
h1 { font-size: 34px; line-height: 36px; font-weight: 800; font-stretch: 80%; }
h2 { font-size: 20px; line-height: 24px; font-weight: 700; padding: 24px 16px 12px; }
.head { padding: 16px 16px 8px; }
.hero { position: relative; display: block; width: 100%; height: 340px; margin-top: calc(-1 * var(--top)); }
.hero img { width: 100%; height: 100%; }
.hero > span { position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 16px 16px; background: rgba(11,12,15,.82); }
.hero b { display: block; font-size: 14px; line-height: 18px; font-weight: 600; color: var(--hot); }
.hero strong { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 34px; line-height: 36px; font-weight: 800; font-stretch: 80%; margin-top: 2px; }
.row { display: flex; gap: 10px; overflow-x: auto; padding: 0 16px; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding-left: 16px; }
.row::-webkit-scrollbar { display: none; }
.card { flex: none; width: 150px; scroll-snap-align: start; }
.card img { width: 150px; height: 150px; }
.card.round img { border-radius: 50%; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 10px; padding: 0 16px; }
.grid .card { width: 100%; }
.grid .card img { width: 100%; height: auto; aspect-ratio: 1; }
.t, .s { display: block; overflow: hidden; text-overflow: ellipsis; }
.t { font-weight: 600; }
.s { font-size: 13px; line-height: 17px; color: var(--dim); margin-top: 2px; }
.card .t, .card .s { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.card .t { margin-top: 8px; }
.song { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px; padding: 6px 16px; }
.song img { width: 52px; height: 52px; flex: none; }
.song > span { flex: 1; min-width: 0; }
.song .t, .song .s { white-space: nowrap; }
.song time { font-size: 13px; color: var(--dim); }
.song.on { background: var(--panel); }
.song.on .t { color: var(--hot); }
.chips { display: flex; gap: 8px; overflow-x: auto; padding: 14px 16px 0; scrollbar-width: none; }
.chips::-webkit-scrollbar { display: none; }
.chip { flex: none; min-height: 44px; padding: 0 16px; border-radius: 22px; background: var(--panel); font-weight: 600; }
.chip[aria-pressed="true"] { background: var(--fg); color: var(--bg); }
.note { padding: 32px 16px; color: var(--dim); }
.main { display: flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 24px; border-radius: 12px; background: var(--hot); color: var(--bg); font-weight: 700; margin-top: 14px; }
.main.wide { width: 100%; }
.main.quiet { background: var(--panel); color: var(--fg); }
.field { width: 100%; height: 52px; padding: 0 16px; border-radius: 12px; background: var(--panel); font-size: 17px; user-select: text; -webkit-user-select: text; margin-top: 12px; }
.field::placeholder { color: var(--dim); }
.backbar { position: absolute; left: 8px; top: calc(var(--top) + 8px); z-index: 2; background: rgba(11,12,15,.7); }
#nav { position: absolute; left: 0; right: 0; bottom: 0; height: var(--nav); padding-bottom: var(--bot); display: flex; align-items: center; justify-content: space-around; background: var(--bg); }
#nav [aria-current] { background: var(--fg); color: var(--bg); }
#mini { position: absolute; left: 0; right: 0; bottom: var(--nav); height: 64px; display: none; align-items: center; background: var(--hot); color: var(--bg); padding-right: 6px; }
.has-song #mini { display: flex; }
#mini .open { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; }
#mini img { width: 64px; height: 64px; flex: none; }
#mini .open > span { min-width: 0; }
#mini .t, #mini .s { white-space: nowrap; }
#mini .t { font-weight: 700; } #mini .s { color: inherit; margin: 0; }
#player { position: absolute; inset: 0; background: var(--bg); overflow-y: auto; overscroll-behavior: contain; transform: translateY(100%); visibility: hidden; transition: transform .25s, visibility 0s .25s; padding-bottom: calc(24px + var(--bot)); }
.open-player #player { transform: none; visibility: visible; transition: transform .25s; }
#bar { position: absolute; left: 0; right: 0; top: 0; z-index: 3; }
#bar .ib { position: absolute; left: 8px; top: calc(var(--top) + 8px); background: rgba(11,12,15,.7); }
.video #bar { position: sticky; height: calc(var(--top) + 60px); background: var(--bg); }
.video #player #art { position: sticky; top: calc(var(--top) + 60px); z-index: 2; aspect-ratio: 16 / 9; width: 100%; height: auto; min-height: 0; max-height: none; object-fit: cover; }
[hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) { #player, .open-player #player { transition: none; } }
#art { width: 100%; height: min(100vw, 46vh); }
#seek { display: block; width: 100%; height: 28px; margin: -14px 0 0; position: relative; appearance: none; -webkit-appearance: none; background: linear-gradient(var(--hot), var(--hot)) 0 50% / var(--done, 0%) 4px no-repeat, linear-gradient(#4a4d55, #4a4d55) 0 50% / 100% 4px no-repeat; }
#seek::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--hot); }
.pad { padding: 0 16px; }
.times { display: flex; justify-content: space-between; font-size: 13px; color: var(--dim); }
.names { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.names > div { flex: 1; min-width: 0; }
.names h1 { font-size: 32px; line-height: 34px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.names p { color: var(--dim); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ctl { display: flex; align-items: center; justify-content: space-between; margin: 16px 0; }
.ctl .big { width: 72px; height: 72px; border-radius: 36px; background: var(--hot); color: var(--bg); }
.ctl .on, .names .on { color: var(--hot); }
.names .on path { fill: currentColor; }
.acts { display: flex; gap: 8px; }
.acts button { flex: 1; min-height: 48px; border-radius: 12px; background: var(--panel); font-size: 14px; font-weight: 600; text-align: center; }
.acts [aria-pressed="true"] { background: var(--hot); color: var(--bg); }
#cin-return { position: fixed; right: 12px; bottom: 96px; }
`;

  // ---------- screens ----------
  const host = el('div', { id: 'cinema-music' });
  const shadow = host.attachShadow({ mode: 'open' });
  const root = el('div', { id: 'root' }), view = el('main', { id: 'view' }), nav = el('nav', { id: 'nav' });
  const picture = (node, size, cls) => { const src = typeof node === 'string' ? node : cover(node, size); const i = el('img', { alt: '', loading: 'lazy', decoding: 'async', className: cls || '' }); if (src) i.src = src; return i; };

  function start(it) {
    if (!it.ep) return;
    if (playable(it.ep)) {
      const id = (it.ep.watchEndpoint || {}).videoId;
      if (id) known[id] = { title: it.title, sub: it.sub, img: cover(it.img) };
      navigate(it.ep);
      return;
    }
    if (it.ep.browseEndpoint) show({ name: 'page', ep: it.ep.browseEndpoint, title: it.title, img: it.img });
  }
  const names = (it) => [el('span', { className: 't' }, it.title), it.sub && el('span', { className: 's' }, it.sub)];
  const card = (it) => el('button', { type: 'button', className: 'card' + (it.round ? ' round' : ''), on: { click: () => start(it) } }, picture(it.img, 400), names(it));
  const song = (it) => el('button', { type: 'button', className: 'song', on: { click: () => start(it) } }, cover(it.img) && picture(it.img, 120), el('span', {}, names(it)), it.length && el('time', {}, it.length));
  function shelf(s, asCards) {
    const box = el('section', {}, s.title && el('h2', {}, s.title));
    if (asCards || s.cards) box.append(el('div', { className: 'row' }, s.list.map(card))); else box.append(...s.list.map(song));
    return box;
  }
  const chipRow = (list) => el('div', { className: 'chips' }, list.map((c) => { const b = el('button', { type: 'button', className: 'chip', on: { click: c.run } }, c.title); b.setAttribute('aria-pressed', String(!!c.on)); return b; }));
  const note = (msg, ...kids) => el('div', { className: 'note' }, el('p', {}, msg), ...kids);
  const loggedIn = () => { try { return !!window.ytcfg.get('LOGGED_IN'); } catch (e) { return false; } };
  const signIn = () => el('button', { type: 'button', className: 'main', on: { click: () => { const a = $('a.sign-in-link'); if (a) location.href = a.href; else original(true); } } }, 'Sign in');

  let stack = [{ name: 'home' }], turn = 0;
  // Loads more when the end of the page comes near.
  function endless(tokens, add) {
    let busy = false;
    const id = turn;
    view.onscroll = async () => {
      if (busy || !tokens.length || id !== turn || view.scrollTop + view.clientHeight < view.scrollHeight - 900) return;
      busy = true;
      try {
        const d = await api('/browse', { continuation: tokens.shift() });
        if (id !== turn) return;
        const list = sections(d), loose = list.length ? [] : items(d);
        tokens.unshift(...more(d));
        list.forEach(add);
        if (loose.length) add({ title: '', list: loose, cards: false });
      } catch (e) { tokens = []; }
      busy = false;
      if (id === turn) view.onscroll();
    };
  }

  const SCREENS = {
    async home(s) {
      const d = await api('/browse', { browseId: 'FEmusic_home', ...(s.params ? { params: s.params } : {}) });
      const all = sections(d), out = [];
      const top = all.find((x) => x.cards && x.list.length);
      if (top) {
        const it = top.list[0];
        out.push(el('button', { type: 'button', className: 'hero', on: { click: () => start(it) } }, picture(it.img, 800), el('span', {}, el('b', {}, top.title || 'For you'), el('strong', {}, it.title))));
        top.list = top.list.slice(1);
      }
      if (!loggedIn()) out.push(note('You are not signed in, so this is not your own home page.', signIn()));
      const moods = chips(d).filter((c) => c.ep.browseEndpoint);
      if (moods.length) out.push(chipRow(moods.map((c) => ({ title: c.title, on: c.on, run: () => replace({ name: 'home', params: c.on ? '' : c.ep.browseEndpoint.params }) }))));
      out.push(...all.filter((x) => x.list.length).map((x) => shelf(x, true)));
      endless(more(d), (x) => view.append(shelf(x, true)));
      return out;
    },
    async search(s) {
      const results = el('div');
      const input = el('input', { className: 'field', type: 'search', placeholder: 'Songs, albums, artists', value: s.query || '', autocomplete: 'off', enterKeyHint: 'search', 'aria-label': 'Search' });
      let latest = 0;
      const run = async (params) => {
        s.query = input.value.trim(); s.params = params;
        const mine = ++latest;
        if (!s.query) return results.replaceChildren();
        results.replaceChildren(note('Searching'));
        try {
          const d = await api('/search', { query: s.query, ...(params ? { params } : {}) });
          if (mine !== latest) return;
          const kinds = chips(d).filter((c) => c.ep.searchEndpoint);
          const list = sections(d);
          results.replaceChildren(chipRow(kinds.map((c) => ({ title: c.title, on: c.on, run: () => run(c.on ? '' : c.ep.searchEndpoint.params) }))), ...(list.length ? list.map((x) => shelf(x)) : [note('Nothing found.')]));
        } catch (e) { if (mine === latest) results.replaceChildren(note(e.message)); }
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { input.blur(); run(''); } });
      if (s.query) run(s.params);
      return [el('div', { className: 'head' }, el('h1', {}, 'Search'), input), results];
    },
    async library(s) {
      const tabs = [['Recent', 'FEmusic_library_landing'], ['Liked songs', 'VLLM'], ['Playlists', 'FEmusic_liked_playlists'], ['Albums', 'FEmusic_liked_albums'], ['Artists', 'FEmusic_library_corpus_track_artists']];
      const id = s.tab || tabs[0][1];
      const head = [el('div', { className: 'head' }, el('h1', {}, 'Library')), chipRow(tabs.map(([title, tab]) => ({ title, on: tab === id, run: () => replace({ name: 'library', tab }) })))];
      if (!loggedIn()) return [...head, note('Sign in to see your library.', signIn())];
      const d = await api('/browse', { browseId: id }), all = sections(d);
      const draw = (x) => (x.cards ? el('section', {}, x.title && el('h2', {}, x.title), el('div', { className: 'grid', style: x.title ? '' : 'padding-top:20px' }, x.list.map(card))) : shelf(x));
      endless(more(d), (x) => view.append(draw(x)));
      return [...head, ...(all.length ? all.map(draw) : [note('Nothing here yet.')])];
    },
    async history() {
      const head = el('div', { className: 'head' }, el('h1', {}, 'History'));
      if (!loggedIn()) return [head, note('Sign in to see your history.', signIn())];
      const d = await api('/browse', { browseId: 'FEmusic_history' }), all = sections(d);
      endless(more(d), (x) => view.append(shelf(x)));
      return [head, ...(all.length ? all.map((x) => shelf(x)) : [note('Nothing here yet.')])];
    },
    async page(s) {
      const d = await api('/browse', { browseId: s.ep.browseId, ...(s.ep.params ? { params: s.ep.params } : {}) });
      const HEADERS = ['musicResponsiveHeaderRenderer', 'musicImmersiveHeaderRenderer', 'musicVisualHeaderRenderer', 'musicDetailHeaderRenderer', 'musicHeaderRenderer'];
      const h = (find(d.header, HEADERS)[0] || find(d.contents, HEADERS)[0] || [])[1] || {};
      const title = text(h.title) || s.title || '';
      const sub = text(h.subtitle) || text(h.straplineTextOne);
      const all = sections(d);
      const play = find(h, ['watchPlaylistEndpoint', 'watchEndpoint'])[0];
      const lead = play ? { title, sub, img: null, ep: { [play[0]]: play[1] } } : (all.find((x) => !x.cards) || { list: [] }).list.find((i) => playable(i.ep));
      endless(more(d), (x) => view.append(shelf(x)));
      return [
        el('div', { className: 'hero' }, picture(cover(h, 800) || s.img, 800), el('span', {}, el('strong', {}, title), sub && el('span', { className: 's' }, sub))),
        lead && el('div', { className: 'pad', style: 'padding-bottom:12px' }, el('button', { type: 'button', className: 'main wide', on: { click: () => start(lead) } }, 'Play')),
        ...(all.length ? all.map((x) => shelf(x)) : [note('Nothing to show here.')]),
      ];
    },
    async options() {
      const line = (label, run) => el('button', { type: 'button', className: 'main wide quiet', on: { click: run } }, label);
      return [el('div', { className: 'head' }, el('h1', {}, 'Options'),
        line(sleepLabel(), (e) => { nextSleep(); e.currentTarget.textContent = sleepLabel(); }),
        line('Show the original YouTube Music', () => original(true)),
        line('Reload', () => location.reload()),
        el('p', { className: 'note', style: 'padding:24px 0' }, `My Music ${VERSION}. ${loggedIn() ? 'Signed in.' : 'Not signed in.'}`))];
    },
  };

  async function draw() {
    const s = stack[stack.length - 1], mine = ++turn;
    view.onscroll = null;
    nav.querySelectorAll('button').forEach((b) => { if (b.dataset.name === stack[0].name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    root.querySelectorAll('.backbar').forEach((b) => b.remove());
    if (stack.length > 1) root.insertBefore(iconButton('back', 'Back', () => { stack.pop(); draw(); }, 'backbar'), nav);
    view.replaceChildren(note('Loading'));
    view.scrollTop = 0;
    let out;
    try { out = await SCREENS[s.name](s); } catch (e) {
      out = [note(e.message, el('button', { type: 'button', className: 'main', on: { click: draw } }, 'Try again'), el('button', { type: 'button', className: 'main quiet', on: { click: () => original(true) } }, 'Show the original page'))];
    }
    if (mine === turn) view.replaceChildren(...out.filter(Boolean));
  }
  const show = (s) => { closePlayer(); stack.push(s); draw(); };
  const replace = (s) => { stack[stack.length - 1] = s; draw(); };

  // The original page, with a button to come back.
  const back = el('button', { id: 'cin-return', type: 'button', className: 'main', style: 'z-index:2147483000;display:none;background:#ffd166;color:#0b0c0f;font:700 15px/20px -apple-system,sans-serif;margin:0', on: { click: () => original(false) } }, 'My Music');
  function original(on) { if (on) closePlayer(); root.style.display = on ? 'none' : ''; back.style.display = on ? 'flex' : 'none'; if (!on) tick(); }

  // ---------- sleep timer ----------
  const SLEEP = [0, 15, 30, 60];
  let sleepChoice = 0, sleepAt = 0;
  const sleepLabel = () => (sleepChoice ? `Sleep in ${SLEEP[sleepChoice]} min` : 'Sleep timer');
  function nextSleep() { sleepChoice = (sleepChoice + 1) % SLEEP.length; sleepAt = sleepChoice ? Date.now() + SLEEP[sleepChoice] * 60000 : 0; tick(); }
  function sleepCheck() { if (sleepAt && Date.now() >= sleepAt) { sleepAt = sleepChoice = 0; call('pauseVideo'); } }

  // ---------- video ----------
  // YouTube's video cannot be moved without stopping it. So it is pinned in place underneath, and this
  // interface gets a window cut out exactly there. A clear shield over the window takes the taps.
  const UNDER = `
html[data-my-music-video] ytmusic-player-page, html[data-my-music-video] ytmusic-player-page #main-panel { visibility: visible !important; transform: none !important; opacity: 1 !important; display: block !important; }
html[data-my-music-video] ytmusic-player-page { z-index: 1000 !important; }
html[data-my-music-video] ytmusic-player #song-video { display: block !important; position: fixed !important; left: 0 !important; top: var(--mm-top) !important; width: 100vw !important; height: var(--mm-height) !important; z-index: 2147482000 !important; padding: 0 !important; margin: 0 !important; box-sizing: border-box !important; background: #000; }
html[data-my-music-video] #song-video #movie_player, html[data-my-music-video] #song-video .html5-video-container, html[data-my-music-video] #song-video > * { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
html[data-my-music-video] #movie_player video { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; object-fit: contain !important; }
html[data-my-music-video] #movie_player > :not(.html5-video-container) { display: none !important; }`;
  let wantVideo = true, finding = '';
  const hasVideo = () => { const p = $('ytmusic-player'); return !!p && p.hasAttribute('video-mode') && !/ATV/.test(p.getAttribute('playback-mode') || ''); };
  const shield = el('div', { id: 'shield' });
  shield.setAttribute('style', 'position:fixed;left:0;right:0;z-index:2147483001;display:none');
  let downY = 0;
  shield.addEventListener('touchstart', (e) => { downY = e.touches[0].clientY; }, { passive: true });
  shield.addEventListener('touchend', (e) => { if (e.changedTouches[0].clientY - downY > 70) { e.preventDefault(); closePlayer(); } });
  shield.addEventListener('click', () => toggle());
  function closePlayer() { root.classList.remove('open-player'); placeVideo(); }
  function placeVideo() {
    if (!ui.art) return;
    const on = wantVideo && hasVideo(), open = root.classList.contains('open-player');
    root.classList.toggle('video', on);
    put(ui.video, finding || (on ? 'Show cover' : hasVideo() ? 'Show video' : 'Find video'));
    ui.full.hidden = !on;
    const b = on && open && root.style.display !== 'none' ? ui.art.getBoundingClientRect() : null;
    const settled = b && b.height > 0 && getComputedStyle(ui.player).transform === 'none'; // not while it slides in
    const html = document.documentElement;
    if (!settled) { html.removeAttribute('data-my-music-video'); root.style.clipPath = ''; shield.style.display = 'none'; return; }
    const top = Math.round(b.top), h = Math.round(b.height), w = innerWidth, all = innerHeight;
    html.style.setProperty('--mm-top', top + 'px'); html.style.setProperty('--mm-height', h + 'px');
    html.setAttribute('data-my-music-video', '');
    root.style.clipPath = `polygon(evenodd, 0 0, ${w}px 0, ${w}px ${all}px, 0 ${all}px, 0 0, 0 ${top}px, ${w}px ${top}px, ${w}px ${top + h}px, 0 ${top + h}px, 0 ${top}px)`;
    shield.style.top = top + 'px'; shield.style.height = h + 'px'; shield.style.display = 'block';
  }
  const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // Album tracks come with a still picture only: look for the video of the same song.
  async function videoButton() {
    if (hasVideo()) { wantVideo = !wantVideo; placeVideo(); return; }
    const c = current();
    if (!c || finding) return;
    const say = (m) => { finding = m; placeVideo(); };
    say('Searching');
    try {
      const artist = c.sub.split(' • ')[0], data = await api('/search', { query: `${c.title} ${artist}`, params: 'EgWKAQIQAWoKEAkQChAFEAMQBA%3D%3D' }); // the "Videos" filter
      const hits = items(data).filter((i) => i.ep.watchEndpoint && plain(i.title).includes(plain(c.title)));
      const official = (i) => /VIDEO_TYPE_OMV/.test(JSON.stringify(i.ep));
      const hit = hits.find(official) || hits.find((i) => plain(i.sub).includes(plain(artist)));
      if (!hit) { say('No video found'); setTimeout(() => say(''), 2500); return; }
      known[hit.ep.watchEndpoint.videoId] = { title: hit.title, sub: hit.sub, img: cover(hit.img) };
      wantVideo = true;
      navigate(hit.ep);
      say('');
    } catch (e) { say('Search failed'); setTimeout(() => say(''), 2500); }
  }
  function fullScreen() {
    const v = $('#movie_player video');
    if (v) try { (v.webkitEnterFullscreen || v.requestFullscreen).call(v); } catch (e) { /* not started yet */ }
  }

  // ---------- player ----------
  const ui = {};
  const toggle = () => (call('getPlayerState') === 1 ? call('pauseVideo') : call('playVideo'));
  function buildPlayer() {
    ui.miniImg = picture(''); ui.miniT = el('span', { className: 't' }); ui.miniS = el('span', { className: 's' });
    ui.miniPlay = iconButton('play', 'Play', toggle);
    const mini = el('div', { id: 'mini' }, el('button', { type: 'button', className: 'open', 'aria-label': 'Open player', on: { click: () => { root.classList.add('open-player'); tick(); setTimeout(placeVideo, 300); } } }, ui.miniImg, el('span', {}, ui.miniT, ui.miniS)), ui.miniPlay, iconButton('next', 'Next song', () => press('.next-button')));
    ui.art = picture(''); ui.art.id = 'art';
    ui.seek = el('input', { id: 'seek', type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Position' });
    ui.seek.addEventListener('input', () => { ui.drag = Date.now(); paintSeek(); });
    ui.seek.addEventListener('change', () => { call('seekTo', (ui.seek.value / 1000) * (call('getDuration') || 0), true); ui.drag = 0; });
    ui.now = el('span'); ui.all = el('span'); ui.title = el('h1'); ui.sub = el('p');
    ui.play = iconButton('play', 'Play', toggle, 'big', 32);
    ui.repeat = iconButton('repeat', 'Repeat', () => { press('.repeat'); setTimeout(tick, 150); });
    ui.like = iconButton('heart', 'Like', () => { const n = $('ytmusic-player-page ytmusic-like-button-renderer, ytmusic-player-bar ytmusic-like-button-renderer'), b = n && [...n.querySelectorAll('button')].find((x) => !/dis/i.test(x.getAttribute('aria-label') || 'dis')); if (b) b.click(); setTimeout(tick, 300); });
    ui.sleep = el('button', { type: 'button', on: { click: nextSleep } });
    ui.video = el('button', { type: 'button', on: { click: videoButton } });
    ui.full = el('button', { type: 'button', on: { click: fullScreen } }, 'Full screen');
    ui.queue = el('div');
    const player = el('section', { id: 'player', 'aria-label': 'Player' }, el('div', { id: 'bar' }, iconButton('down', 'Close player', closePlayer, 'backbar-static')), ui.art, ui.seek,
      el('div', { className: 'pad' }, el('div', { className: 'times' }, ui.now, ui.all),
        el('div', { className: 'names' }, el('div', {}, ui.title, ui.sub), ui.like),
        el('div', { className: 'ctl' }, iconButton('shuffle', 'Shuffle the queue', () => { press('.shuffle'); setTimeout(tick, 300); }), iconButton('prev', 'Previous song', () => press('.previous-button'), '', 28), ui.play, iconButton('next', 'Next song', () => press('.next-button'), '', 28), ui.repeat),
        el('div', { className: 'acts' }, ui.video, ui.full, ui.sleep)),
      ui.queue);
    ui.player = player;
    let y = 0;
    ui.art.addEventListener('touchstart', (e) => { y = e.touches[0].clientY; }, { passive: true });
    ui.art.addEventListener('touchend', (e) => { if (e.changedTouches[0].clientY - y > 70) closePlayer(); }, { passive: true });
    return [mini, player];
  }
  const paintSeek = () => ui.seek.style.setProperty('--done', ui.seek.value / 10 + '%');
  const put = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  const putIcon = (b, name, label, size) => { if (b.dataset.i !== name) { b.dataset.i = name; b.replaceChildren(icon(name, size)); b.setAttribute('aria-label', label); } };
  let queueKey = '';
  function tick() {
    if (!ui.art || document.hidden) return;
    const c = current();
    root.classList.toggle('has-song', !!c);
    if (!c) return;
    if (ui.src !== c.img) { ui.src = c.img; ui.miniImg.src = c.img; ui.art.src = c.img; }
    put(ui.miniT, c.title); put(ui.miniS, c.sub); put(ui.title, c.title); put(ui.sub, c.sub);
    const s = call('getPlayerState'), on = s === 1 || s === 3;
    putIcon(ui.miniPlay, on ? 'pause' : 'play', on ? 'Pause' : 'Play', 22); putIcon(ui.play, on ? 'pause' : 'play', on ? 'Pause' : 'Play', 32);
    placeVideo();
    if (!root.classList.contains('open-player')) return;
    const t = call('getCurrentTime') || 0, d = call('getDuration') || 0;
    if (!ui.drag || Date.now() - ui.drag > 4000) { ui.seek.value = d ? (t / d) * 1000 : 0; paintSeek(); }
    put(ui.now, time(t)); put(ui.all, time(d)); put(ui.sleep, sleepLabel()); ui.sleep.setAttribute('aria-pressed', String(!!sleepChoice));
    const like = $('ytmusic-player-page ytmusic-like-button-renderer, ytmusic-player-bar ytmusic-like-button-renderer');
    ui.like.classList.toggle('on', !!like && like.getAttribute('like-status') === 'LIKE');
    const rep = $('ytmusic-player-controls .repeat button'), mode = rep ? rep.getAttribute('aria-label') || '' : '';
    ui.repeat.classList.toggle('on', !!mode && !/off/i.test(mode));
    const q = queue(), at = Math.max(0, q.findIndex((x) => x.id === c.id)), key = q.map((x) => x.id).join() + at;
    if (key !== queueKey) {
      queueKey = key;
      const next = q.slice(at + 1, at + 26);
      ui.queue.replaceChildren(...(next.length ? [el('h2', {}, 'Up next'), ...next.map((x) => el('button', { type: 'button', className: 'song', on: { click: () => { const b = x.node.querySelector('ytmusic-play-button-renderer'); (b || x.node).click(); } } }, picture(x.img, 120), el('span', {}, names(x)), x.length && el('time', {}, x.length)))] : []));
    }
  }

  // ---------- start ----------
  function boot() {
    const font = el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..100,400..800&display=swap' });
    (document.head || document.documentElement).append(font);
    for (const [name, label] of [['home', 'Home'], ['search', 'Search'], ['library', 'Library'], ['history', 'History'], ['options', 'Options']]) {
      const b = iconButton(name, label, () => { stack = [{ name }]; draw(); });
      b.dataset.name = name;
      nav.append(b);
    }
    const style = el('style');
    style.textContent = CSS;
    root.append(view, nav, ...buildPlayer());
    shadow.append(style, root, shield, back);
    const under = el('style');
    under.textContent = UNDER;
    (document.head || document.documentElement).append(under);
    addEventListener('resize', placeVideo);
    // Keep taps and typing away from the page underneath.
    ['click', 'keydown', 'keyup', 'keypress', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup'].forEach((n) => host.addEventListener(n, (e) => e.stopPropagation()));
    document.documentElement.append(host);
    draw();
    setInterval(() => { tick(); sleepCheck(); }, 500);
    document.addEventListener('timeupdate', sleepCheck, true); // still fires while playing in the background
    document.addEventListener('visibilitychange', tick);
  }
  boot();
}

// ---------- getting into the page ----------
// Some apps run scripts walled off from the page's own variables. Then nothing above can reach
// YouTube Music's data or player, so the script adds itself to the page as an ordinary script.
(function () {
  if (location.hostname !== 'music.youtube.com' || window.top !== window) return;
  const t0 = Date.now();
  function inject() {
    const known = document.querySelector('script[nonce]');
    if (!known) return false;
    const s = document.createElement('script');
    s.nonce = known.nonce || known.getAttribute('nonce');
    let code = `(${myMusic})()`;
    try { if (window.trustedTypes) code = window.trustedTypes.createPolicy('my-music-' + Date.now(), { createScript: (x) => x }).createScript(code); } catch (e) { /* try without */ }
    try { s.textContent = code; document.documentElement.append(s); s.remove(); } catch (e) { return false; }
    return document.documentElement.hasAttribute('data-my-music');
  }
  (function start() {
    const root = document.documentElement;
    if (root && root.hasAttribute('data-my-music')) return;
    if (root && (window.ytcfg || inject() || Date.now() - t0 > 8000)) myMusic(); // does nothing if inject() worked
    else setTimeout(start, 50);
  })();
})();
