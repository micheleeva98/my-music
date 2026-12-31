// ==UserScript==
// @name         My Music
// @namespace    my-music
// @version      0.8.1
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
  const VERSION = '0.8.1';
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
    back: 'M15 5l-7 7 7 7', down: 'M5 9l7 7 7-7', play: 'M7 4l13 8-13 8Z', pause: 'M8 5v14M16 5v14', next: 'M5 5l10 7-10 7ZM19 5v14', prev: 'M19 5 9 12l10 7ZM5 5v14',
    shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3', repeat: 'M4 11V7h15M16 4l3 3-3 3M20 13v4H5M8 20l-3-3 3-3',
    grip: 'M5 9h14M5 15h14', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', dots: 'M12 5h.01M12 12h.01M12 19h.01', close: 'M6 6l12 12M18 6 6 18', check: 'M5 12l5 5 9-10', moon: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10Z',
    settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z', video: 'M4 6h11v12H4ZM15 10l5-3v10l-5-3', cover: 'M4 4h16v16H4ZM4 16l5-5 4 4 3-3 4 4',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', playnext: 'M4 6h16M4 11h9M4 16h6M15 13l5 3.5-5 3.5Z', queue: 'M4 6h16M4 11h16M4 16h8M18 14v6M15 17h6', radio: 'M8 16a6 6 0 0 1 0-8M16 8a6 6 0 0 1 0 8M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14M12 12h.01',
    album: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', artist: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21a8 8 0 0 1 16 0', share: 'M12 15V4M8 7l4-4 4 4M5 12v8h14v-8',
    page: 'M4 5h16v14H4ZM4 9h16', reload: 'M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4', rewind: 'M12 6l-7 6 7 6ZM20 6l-7 6 7 6Z', forward: 'M12 6l7 6-7 6ZM4 6l7 6-7 6Z',
    heart: 'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20Z',
  };
  Object.assign(ICONS, {
    ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM5.6 5.6l12.8 12.8', plus: 'M12 5v14M5 12h14', save: 'M4 6h13M4 11h13M4 16h6M17 14v7M13.5 17.5h7',
  });
  function icon(name, size = 22) {
    const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
    p.setAttribute('d', ICONS[name]);
    if (name === 'dots') s.setAttribute('stroke-width', 3);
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
  const menuOf = (r) => ((r.menu || {}).menuRenderer || {}).items || [];
  const isRound = (img, ep) => /CIRCLE/.test(JSON.stringify(img || '').slice(-200)) || /PAGE_TYPE_ARTIST/.test(JSON.stringify((ep || {}).browseEndpoint || ''));
  // The artists a line of text links to.
  const artistsIn = (...texts) => texts.flatMap((t) => (t || {}).runs || []).map((r) => ({ id: (((r.navigationEndpoint || {}).browseEndpoint) || {}).browseId || '', name: r.text })).filter((a) => /^UC/.test(a.id));
  function item(kind, r) {
    if (kind === 'musicTwoRowItemRenderer') {
      const ep = r.navigationEndpoint;
      return { title: text(r.title), sub: text(r.subtitle), img: r.thumbnailRenderer, ep, round: isRound(r.thumbnailRenderer, ep), menu: menuOf(r), artists: artistsIn(r.subtitle) };
    }
    if (kind === 'musicResponsiveListItemRenderer') {
      const cols = (r.flexColumns || []).map((c) => (c.musicResponsiveListItemFlexColumnRenderer || {}).text);
      const play = (first(r.overlay, 'musicPlayButtonRenderer') || {}).playNavigationEndpoint;
      const run = ((cols[0] || {}).runs || []).map((x) => x.navigationEndpoint).find(Boolean);
      const id = (r.playlistItemData || {}).videoId;
      const song = [run, r.navigationEndpoint, play].find((e) => e && e.watchEndpoint) || (id && { watchEndpoint: { videoId: id } });
      // "Artist • 51M plays • Album": the play count only gets in the way
      const parts = cols.slice(1).map(text).filter(Boolean).join(' • ').split(' • ').filter((x) => !/^[\d.,]+\s?[KMB]?\s+(plays|views)$/i.test(x.trim()));
      let length = text(((r.fixedColumns || [])[0] || {}).musicResponsiveListItemFixedColumnRenderer?.text);
      if (parts.length && /^\d+(:\d\d)+$/.test(parts[parts.length - 1].trim())) length = parts.pop().trim(); // the length gets its own column
      const ep = song || r.navigationEndpoint || run || play;
      return { title: text(cols[0]), sub: parts.join(' • '), img: r.thumbnail, ep, length, index: text(r.index), id: song ? song.watchEndpoint.videoId : '', round: !song && isRound(r.thumbnail, ep), menu: menuOf(r), artists: artistsIn(...cols.slice(1)) };
    }
    if (kind === 'musicMultiRowListItemRenderer') return { title: text(r.title), sub: [text(r.secondTitle), text(first(r, 'playbackProgressText')).replace(/^[ •]+/, ''), text(r.subtitle).split(' • ').pop()].filter(Boolean).join(' • '), img: r.thumbnail, ep: r.onTap, episode: true, menu: menuOf(r) }; // podcast episodes
    if (kind === 'musicNavigationButtonRenderer') return { title: text(r.buttonText), ep: r.clickCommand, tile: true, color: r.solid ? '#' + (r.solid.leftStripeColor & 0xffffff).toString(16).padStart(6, '0') : '' }; // moods and genres
    return null;
  }
  // Podcasts: an episode, or a page of a show.
  const isTalk = (it) => !!it.episode || !!it.talk || /PODCAST|NON_MUSIC_AUDIO|"MPSP/.test(JSON.stringify(it.ep || ''));
  const ITEMS = ['musicTwoRowItemRenderer', 'musicResponsiveListItemRenderer', 'musicMultiRowListItemRenderer', 'musicNavigationButtonRenderer'];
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
      if (k === 'musicCardShelfRenderer' && s.onTap) list.unshift({ title: text(s.title), sub: text(s.subtitle), img: s.thumbnail, ep: s.onTap, round: isRound(s.thumbnail, s.onTap), menu: menuOf(s) });
      const header = s.header ? find(s.header, ['title']).map(([, t]) => text(t)).find(Boolean) : '';
      const all = [((((find(s.header, ['moreContentButton'])[0] || [])[1] || {}).buttonRenderer || {}).navigationEndpoint), s.bottomEndpoint].find((e) => e && e.browseEndpoint);
      if (list.length) out.push({ all, title: k === 'musicCardShelfRenderer' ? 'Top result' : header || text(s.title), list, cards: /Carousel|grid/i.test(k), rows: !find(s.contents || s.items || s, ['musicTwoRowItemRenderer']).length });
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
      return { node, title: text(d.title), sub: text(d.shortBylineText || d.longBylineText), img: d.thumbnail, length: text(d.lengthText), id: d.videoId || ((d.navigationEndpoint || {}).watchEndpoint || {}).videoId, byline: d.longBylineText, menu: menuOf(d) };
    });
  }
  const known = {}; // cover and names of what was tapped, by video id
  // What is playing, or what was just tapped and is still loading.
  function current() {
    const d = call('getVideoData') || {}, id = d.video_id;
    if (pending && (id ? id !== pending.was : false) && (!pending.id || id === pending.id || Date.now() - pending.at > 3000)) pending = null;
    if (pending && Date.now() - pending.at > 12000) pending = null;
    if (pending) return pending;
    if (!id) return saved ? { ...saved, waiting: true } : null; // the song from last time
    const list = queue(), q = list.find((x) => x.id === id) || (known[id] ? null : list.find((x) => x.on)); // a song can play under another id than the queue shows
    if (q) known[id] = { title: q.title, sub: q.sub, img: cover(q.img), artists: artistsIn(q.byline), artist: ((q.byline || {}).runs || []).map((r) => (r.navigationEndpoint || {}).browseEndpoint).find((e) => e && /ARTIST/.test(JSON.stringify(e))) };
    const k = known[id] || {};
    return { id, title: k.title || d.title || '', sub: k.sub || d.author || '', img: k.img || `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`, artist: k.artist, artists: k.artists };
  }

  // ---------- look ----------
  const CSS = `
:host { all: initial; --bg: #0b0c0f; --fg: #f3f3f0; --dim: #a9acb2; --hot: #ffd166; --panel: #1d2026; --panel2: #2a2e36; --top: env(safe-area-inset-top, 0px); --bot: max(0px, calc(env(safe-area-inset-bottom, 0px) - 12px)); --nav: calc(56px + var(--bot)); --ease: cubic-bezier(.2,.85,.25,1); }
* { box-sizing: border-box; margin: 0; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; }
#root, #layer { color: var(--fg); font: 15px/20px Archivo, -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; user-select: none; -webkit-user-select: none; }
#root { position: fixed; inset: 0; z-index: 2147483000; background: var(--bg); overflow: hidden; }
#layer { position: fixed; inset: 0; z-index: 2147483002; pointer-events: none; }
button, input { font: inherit; color: inherit; border: 0; background: none; padding: 0; border-radius: 0; }
button { cursor: pointer; text-align: left; touch-action: manipulation; }
button:active { opacity: .65; }
button:focus-visible, input:focus-visible, [role="slider"]:focus-visible { outline: 2px solid var(--hot); outline-offset: 2px; }
[hidden] { display: none !important; }
svg { display: block; flex: none; }
img { display: block; object-fit: cover; background: var(--panel); -webkit-user-drag: none; }
.ib { width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 22px; }
.over { background: rgba(11,12,15,.6); }

#view { position: absolute; inset: 0; z-index: 0; isolation: isolate; overflow-y: auto; overflow-x: hidden; overscroll-behavior: none; padding: var(--top) 0 calc(var(--nav) + 24px); }
.has-song #view { padding-bottom: calc(var(--nav) + 88px); }
.screen.in { animation: in .22s var(--ease); }
@keyframes in { from { transform: translateX(32px); opacity: 0; } }
#pull { position: absolute; top: calc(var(--top) + 12px); left: 50%; margin-left: -14px; width: 28px; height: 28px; opacity: 0; }
.ring { border-radius: 50%; border: 3px solid var(--panel2); border-top-color: var(--hot); }
.spin { animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
#edge { z-index: 1; position: absolute; left: 0; top: 0; bottom: var(--nav); width: 18px; touch-action: none; }

h1 { font-size: 32px; line-height: 36px; font-weight: 800; font-stretch: 80%; text-wrap: balance; }
h2 { font-size: 20px; line-height: 24px; font-weight: 700; padding: 28px 16px 12px; }
.head { padding: 16px 16px 4px; }
.hero { position: relative; display: block; width: 100%; height: min(340px, 48vh); }
.hero img { width: 100%; height: 100%; }
.hero::after { content: ''; position: absolute; inset: 30% 0 -1px; background: linear-gradient(to top, #0b0c0f 4%, rgba(11,12,15,.82) 38%, rgba(11,12,15,0)); }
.hero > span { position: absolute; left: 16px; right: 16px; bottom: 8px; z-index: 1; }
.hero b { display: block; font-size: 14px; line-height: 18px; font-weight: 600; color: var(--hot); margin-bottom: 4px; }
.hero strong { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 32px; line-height: 36px; font-weight: 800; font-stretch: 80%; }
.meta { padding: 0 16px; color: var(--dim); font-size: 14px; }
.meta button { display: inline-flex; align-items: center; min-height: 32px; color: var(--fg); font-weight: 600; }
.lead { display: flex; align-items: center; gap: 8px; padding: 14px 16px 12px; }

.row { display: flex; align-items: flex-start; gap: 12px; overflow-x: auto; padding: 0 16px; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding-left: 16px; }
.cols { display: grid; grid-auto-flow: column; grid-auto-columns: calc(100% - 40px); overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; }
.cols > * { scroll-snap-align: start; }
.row::-webkit-scrollbar, .cols::-webkit-scrollbar, .chips::-webkit-scrollbar { display: none; }
.card { flex: none; display: block; width: 148px; scroll-snap-align: start; }
.card img { width: 148px; height: 148px; border-radius: 6px; }
.card.round { text-align: center; } .card.round img { border-radius: 50%; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); align-items: start; gap: 20px 12px; padding: 0 16px; }
.grid .card { width: 100%; }
.grid .card img { width: 100%; height: auto; aspect-ratio: 1; }
.t, .s { display: block; overflow: hidden; text-overflow: ellipsis; }
.t { font-weight: 600; }
.s { font-size: 13px; line-height: 17px; color: var(--dim); margin-top: 2px; }
.card .t, .card .s { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.card .t { margin-top: 8px; font-size: 14px; line-height: 18px; }

.song { position: relative; width: 100%; min-width: 0; overflow: hidden; }
.song > .in { display: flex; align-items: center; min-width: 0; padding-right: 4px; background: var(--bg); position: relative; }
.song.plain > .in { padding-right: 16px; }
.song.can { touch-action: pan-y; } .song.can button { touch-action: pan-y; }
.song > .do { position: absolute; inset: 0; display: flex; align-items: center; gap: 8px; padding: 0 20px; background: var(--panel2); color: var(--dim); font-size: 14px; font-weight: 700; }
.song > .do.l { justify-content: flex-end; } .song > .do.go1 { background: var(--hot); color: var(--bg); } .song > .do.bad.go1 { background: #e5484d; color: #fff; }
.song.lift { z-index: 5; } .song.lift > .in { background: var(--panel2); border-radius: 8px; } .song.shift { transition: transform .18s var(--ease); }
.song .grip { touch-action: none; cursor: grab; }
.qhead { display: flex; align-items: center; justify-content: space-between; padding: 20px 8px 4px 16px; } .qhead h2 { padding: 0; }
.qhead button { min-height: 44px; padding: 0 12px; color: var(--dim); font-size: 14px; font-weight: 600; }
.qsub { padding: 14px 16px 6px; color: var(--dim); font-size: 13px; font-weight: 600; }
.quick { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px 16px 0; }
.quick button { display: flex; align-items: center; gap: 10px; min-width: 0; height: 56px; padding-right: 8px; border-radius: 6px; overflow: hidden; background: var(--panel); font-size: 13px; line-height: 16px; font-weight: 700; }
.quick img { width: 56px; height: 56px; flex: none; } .quick span, .tiles span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 16px; }
.tiles button { min-height: 56px; padding: 8px 12px; border-radius: 6px; background: var(--panel); border-left: 5px solid var(--c, var(--panel2)); font-size: 14px; line-height: 18px; font-weight: 700; }
.h { display: flex; align-items: center; justify-content: space-between; padding: 20px 4px 4px 16px; } .h h2 { padding: 0; min-width: 0; }
.h button { flex: none; min-height: 44px; padding: 0 12px; color: var(--dim); font-size: 14px; font-weight: 600; }
.under { padding-top: 60px; }
.kinds { display: flex; gap: 20px; padding: 12px 16px; }
.kinds button { min-height: 44px; color: #7d818a; font-size: 28px; line-height: 32px; font-weight: 800; font-stretch: 80%; }
.kinds [aria-pressed="true"] { color: var(--fg); }
section:empty { display: none; }
.apart section { padding-bottom: 20px; } .apart section::before { content: ''; display: block; height: 1px; margin: 0 16px; background: var(--panel2); }
.song.ep .t { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 18px; } .song.ep .go { min-height: 76px; } .song.ep img { width: 60px; height: 60px; border-radius: 6px; }
#sheet.ask > div { bottom: auto; top: calc(var(--top) + 12px); left: 12px; right: 12px; border-radius: 16px; padding: 12px 16px 16px; animation: fade .2s; }
#sheet.ask h2 { padding: 4px 0 12px; } #sheet.ask .field { padding: 0 16px; background: var(--panel2); } #sheet.ask .btns { display: flex; gap: 8px; margin-top: 12px; } #sheet.ask .main { flex: 1; } #sheet.ask .quiet { background: var(--panel2); }
.waiting #seek b, .waiting .acts { opacity: .4; pointer-events: none; }
.tip { display: flex; align-items: center; gap: 8px; margin: 12px 16px 0; padding: 4px 4px 4px 14px; border-radius: 12px; background: var(--panel); font-size: 14px; } .tip span { flex: 1; padding: 8px 0; }
.song .go { flex: 1; min-width: 0; min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 6px 0 6px 16px; }
.song img { width: 48px; height: 48px; flex: none; border-radius: 4px; }
.song.round img { border-radius: 50%; }
.song .n { flex: none; width: 24px; text-align: center; color: var(--dim); font-variant-numeric: tabular-nums; }
.song .go > .x { flex: 1; min-width: 0; }
.song .t, .song .s { white-space: nowrap; }
.song time { flex: none; font-size: 13px; color: var(--dim); font-variant-numeric: tabular-nums; }
.song .ib { color: var(--dim); }
.song.on .t, .song.on .n { color: var(--hot); }

.chips { display: flex; gap: 8px; overflow-x: auto; padding: 12px 16px 4px; scrollbar-width: none; }
.chip, .pill { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 16px; border-radius: 20px; background: var(--panel); font-size: 14px; font-weight: 600; white-space: nowrap; }
.chip { position: relative; } .chip::after { content: ''; position: absolute; inset: -4px; }
.chip[aria-pressed="true"] { background: var(--fg); color: var(--bg); }
.pill { min-height: 44px; border-radius: 22px; }
.pill[aria-pressed="true"] { color: var(--hot); }
.note { padding: 28px 16px 12px; color: var(--dim); max-width: 480px; }
.note small { display: block; margin-top: 8px; font-size: 12px; line-height: 16px; }
.note .btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.main { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 24px; border-radius: 24px; background: var(--hot); color: var(--bg); font-weight: 700; }
.main.quiet { background: var(--panel); color: var(--fg); }
.lead .main { flex: 1; }

.find { position: relative; margin-top: 12px; }
.find svg { position: absolute; left: 14px; top: 14px; color: var(--dim); pointer-events: none; }
.field { width: 100%; height: 48px; padding: 0 48px 0 46px; border-radius: 24px; background: var(--panel); font-size: 17px; user-select: text; -webkit-user-select: text; appearance: none; -webkit-appearance: none; }
.field::placeholder { color: var(--dim); opacity: 1; } .field::-webkit-search-cancel-button { display: none; }
.find .ib { position: absolute; right: 2px; top: 2px; color: var(--dim); } .find .ib svg { position: static; }
.line { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 52px; padding: 8px 16px; }
.line svg { color: var(--dim); }
.line > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.line > em { font-style: normal; color: var(--dim); }
.switch { width: 48px; height: 28px; border-radius: 14px; background: var(--panel2); position: relative; flex: none; transition: background .15s; }
.switch::after { content: ''; position: absolute; left: 3px; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: var(--fg); transition: transform .15s; }
[aria-checked="true"] .switch { background: var(--hot); } [aria-checked="true"] .switch::after { transform: translateX(20px); background: var(--bg); }

.sk { background: var(--panel); border-radius: 6px; animation: sk 1.2s ease-in-out infinite alternate; }
@keyframes sk { to { opacity: .45; } }
.skrow { display: flex; align-items: center; gap: 12px; padding: 8px 16px; }

#nav { z-index: 1; position: absolute; left: 0; right: 0; bottom: 0; height: var(--nav); padding-bottom: var(--bot); display: flex; background: var(--bg); }
#nav button { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--dim); font-size: 11px; line-height: 13px; font-weight: 600; }
#nav [aria-current] { color: var(--hot); }
#back { z-index: 1; position: absolute; left: 8px; top: calc(var(--top) + 8px); }

#mini { z-index: 1; position: absolute; left: 0; right: 0; bottom: var(--nav); height: 64px; display: none; align-items: center; background: var(--panel); padding-right: 6px; touch-action: none; overflow: hidden; }
.has-song #mini { display: flex; }
#mini .open { flex: 1; min-width: 0; height: 64px; display: flex; align-items: center; gap: 12px; }
#mini img { width: 64px; height: 64px; flex: none; }
#mini .open > span { flex: 1; min-width: 0; }
#mini .t, #mini .s { white-space: nowrap; } #mini .s { margin: 0; }
#mini i { position: absolute; left: 0; top: 0; height: 2px; width: 100%; background: var(--hot); transform: scaleX(var(--p, 0)); transform-origin: 0 0; }

#player { position: absolute; inset: 0; z-index: 2; isolation: isolate; background: var(--bg); overflow-y: auto; overflow-x: hidden; overscroll-behavior: none; transform: translate3d(0,100%,0); visibility: hidden; transition: transform .32s var(--ease), visibility 0s .32s; padding-bottom: calc(24px + var(--bot)); }
.open-player #player { transform: none; visibility: visible; transition: transform .32s var(--ease); }
.drag #player { visibility: visible; transition: none; }
#bar { position: absolute; left: 8px; right: 8px; top: calc(var(--top) + 8px); z-index: 3; display: flex; justify-content: space-between; }
#stage { position: relative; width: 100%; height: min(100vw, 50vh); overflow: hidden; touch-action: none; background: var(--panel); }
#art { width: 100%; height: 100%; background: var(--panel); pointer-events: none; }
.video #bar { position: sticky; left: auto; right: auto; top: 0; height: calc(var(--top) + 56px); padding: calc(var(--top) + 6px) 8px 0; background: var(--bg); }
.video #bar .over { background: none; }
.video #stage { position: sticky; top: calc(var(--top) + 56px); z-index: 2; height: min(56.25vw, calc(100vh - 56px)); background: #000; }
.pad { padding: 0 16px; }
.names { display: flex; align-items: center; gap: 8px; margin-top: 18px; }
.names > div { flex: 1; min-width: 0; }
.names h1 { font-size: 28px; line-height: 32px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.names button.by { display: block; max-width: 100%; min-height: 28px; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.names .ib { margin-right: -10px; }
#seek { position: relative; height: 40px; margin-top: 4px; touch-action: none; cursor: pointer; }
#seek::before, #seek i { content: ''; position: absolute; left: 0; top: 18px; height: 4px; border-radius: 2px; transition: height .12s, top .12s; }
#seek::before { width: 100%; background: var(--panel2); }
#seek i { width: calc(var(--p, 0) * 100%); background: var(--hot); }
#seek b { position: absolute; left: calc(var(--p, 0) * 100%); top: 20px; width: 14px; height: 14px; margin: -7px; border-radius: 50%; background: var(--hot); transition: transform .12s; }
#seek.held::before, #seek.held i { height: 8px; top: 16px; } #seek.held b { transform: scale(1.6); }
.times { display: flex; justify-content: space-between; font-size: 13px; color: var(--dim); margin-top: -6px; font-variant-numeric: tabular-nums; }
.held + .times span:first-child { color: var(--fg); font-weight: 700; }
.ctl { display: flex; align-items: center; justify-content: space-between; margin: 10px -10px 14px; }
.ctl .big, #mini .play { position: relative; }
.ctl .big { width: 68px; height: 68px; border-radius: 34px; background: var(--hot); color: var(--bg); }
.busy::after { content: ''; position: absolute; inset: -5px; border-radius: 50%; border: 3px solid transparent; border-top-color: var(--hot); animation: spin .8s linear infinite; }
#mini .busy::after { inset: 2px; border-width: 2px; }
.ctl .side { color: var(--dim); }
.ctl .on, .names .on { color: var(--hot); }
.ctl .one::before { content: '1'; position: absolute; font-size: 9px; font-weight: 800; line-height: 1; } .ctl .side { position: relative; }
.names .on path { fill: currentColor; }
.acts { display: flex; gap: 8px; }
.acts .pill { flex: 1; padding: 0 8px; }

#sheet { position: absolute; inset: 0; pointer-events: auto; background: rgba(0,0,0,.6); animation: fade .2s; }
@keyframes fade { from { opacity: 0; } }
#sheet > div { position: absolute; left: 0; right: 0; bottom: 0; max-height: 80%; overflow-y: auto; overscroll-behavior: contain; background: var(--panel); border-radius: 16px 16px 0 0; padding: 0 0 calc(12px + env(safe-area-inset-bottom, 0px)); animation: up .28s var(--ease); transition: transform .2s; }
@keyframes up { from { transform: translateY(100%); } }
#sheet .song { padding: 10px 0 6px; } #sheet .song > .in { background: none; } #sheet .grab { height: 20px; display: flex; align-items: center; justify-content: center; } #sheet .grab::before { content: ''; width: 36px; height: 4px; border-radius: 2px; background: #5a5f69; }
#sheet h2 { padding: 8px 16px; font-size: 17px; }
#sheet [aria-checked="true"] span { color: var(--hot); font-weight: 600; }
#toast { position: absolute; left: 16px; right: 16px; bottom: calc(var(--nav) + 76px); display: flex; justify-content: center; }
#toast span { background: var(--fg); color: var(--bg); font-weight: 600; font-size: 14px; padding: 10px 16px; border-radius: 20px; animation: fade .15s; display: flex; align-items: center; gap: 4px; }
#toast button { pointer-events: auto; font-weight: 800; color: #7a4d00; min-height: 44px; margin: -12px -12px -12px 4px; padding: 0 12px; }
#fx { position: absolute; left: 0; width: 100%; overflow: hidden; }
#fx .side { position: absolute; top: -20%; bottom: -20%; width: 46%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; background: rgba(255,255,255,.16); font-weight: 700; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.7); animation: fx .6s forwards; }
#fx .l { left: 0; border-radius: 0 100% 100% 0 / 0 50% 50% 0; } #fx .r { right: 0; border-radius: 100% 0 0 100% / 50% 0 0 50%; }
#fx .mid { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.55); color: #fff; animation: pop .5s forwards; }
#fx .fast { position: absolute; top: 12px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,.7); color: #fff; font-weight: 700; font-size: 13px; padding: 6px 12px; border-radius: 16px; }
@keyframes fx { 0% { opacity: 0; } 20%, 65% { opacity: 1; } 100% { opacity: 0; } }
@keyframes pop { 0% { opacity: 1; transform: scale(.8); } 100% { opacity: 0; transform: scale(1.25); } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01s !important; transition-duration: .01s !important; } .spin, .busy::after { animation-duration: 1.6s !important; } }
`;

  // ---------- building blocks ----------
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('my-music-' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('my-music-' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const host = el('div', { id: 'cinema-music' });
  const shadow = host.attachShadow({ mode: 'open' });
  const root = el('div', { id: 'root' }), view = el('main', { id: 'view' }), nav = el('nav', { id: 'nav', 'aria-label': 'Main' }), layer = el('div', { id: 'layer' });
  const picture = (node, size, cls) => { const src = typeof node === 'string' ? node : cover(node, size); const i = el('img', { alt: '', decoding: 'async', draggable: false, className: cls || '' }); i.loading = 'lazy'; i.src = src || BLANK; return i; };
  const ui = {};

  let toastTimer;
  function toast(msg, undo) {
    const old = layer.querySelector('#toast'); if (old) old.remove();
    layer.append(el('div', { id: 'toast', role: 'status' }, el('span', {}, msg, undo && el('button', { type: 'button', on: { click: () => { layer.querySelector('#toast').remove(); undo(); } } }, 'Undo'))));
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { const t = layer.querySelector('#toast'); if (t) t.remove(); }, undo ? 4500 : 2200);
  }
  // Follows one finger. begin() says whether to take the gesture; the rest is left to normal scrolling.
  function follow(node, h) {
    let a = null;
    node.addEventListener('touchstart', (e) => {
      if (h.own) e.stopPropagation();
      if (e.touches.length > 1) { if (a && a.on) h.end(0, 0, 0, 0); a = null; return; }
      const t = e.touches[0]; a = { x: t.clientX, y: t.clientY, px: t.clientX, py: t.clientY, t0: e.timeStamp, pt: e.timeStamp, vx: 0, vy: 0, dx: 0, dy: 0, axis: '', on: false };
      if (h.down) h.down(t.clientX, t.clientY);
    }, { passive: true });
    node.addEventListener('touchmove', (e) => {
      if (!a) return;
      const t = e.touches[0], dt = Math.max(1, e.timeStamp - a.pt);
      a.dx = t.clientX - a.x; a.dy = t.clientY - a.y;
      a.vx = .6 * a.vx + .4 * (t.clientX - a.px) / dt; a.vy = .6 * a.vy + .4 * (t.clientY - a.py) / dt; a.px = t.clientX; a.py = t.clientY; a.pt = e.timeStamp;
      if (!a.axis) {
        if (h.claim && h.claim(a.dx, a.dy, a) && e.cancelable) e.preventDefault();
        if (Math.hypot(a.dx, a.dy) < 8) return;
        a.axis = Math.abs(a.dx) > Math.abs(a.dy) ? 'x' : 'y';
        if (h.moved) h.moved();
        a.on = !!h.begin(a.axis, a.dx, a.dy, a);
      }
      if (!a.on) return;
      if (e.cancelable) e.preventDefault();
      h.move(a.dx, a.dy, a);
    }, { passive: false });
    const up = (e) => {
      if (!a) return;
      const b = a; a = null;
      if (e.timeStamp - b.pt > 90) b.vx = b.vy = 0; // held still before letting go
      if (b.on) { if (e.cancelable) e.preventDefault(); h.end(e.type === 'touchcancel' ? 0 : b.dx, e.type === 'touchcancel' ? 0 : b.dy, b.vx, b.vy); }
      if (h.up) h.up(e.type === 'touchend' && (!b.axis || (!!h.slop && Math.hypot(b.dx, b.dy) < h.slop && e.timeStamp - b.t0 < 280)), b.x, b.y, e);
    };
    node.addEventListener('touchend', up); node.addEventListener('touchcancel', up);
  }

  const line1 = (l) => { const b = el('button', { type: 'button', className: 'line', on: { click: () => { closeSheet(); l.run(); } } }, l.icon && icon(l.icon), el('span', {}, l.title), l.on && icon('check')); if (l.on !== undefined) b.setAttribute('aria-checked', String(l.on)); return b; };
  // A panel from the bottom: a title and a list of choices.
  function sheet(title, lines, top) {
    closeSheet();
    const box = el('div', { role: 'dialog', 'aria-label': title }, el('div', { className: 'grab' }), top || el('h2', {}, title),
      lines.map(line1));
    const back = el('div', { id: 'sheet', on: { click: (e) => { if (e.target === back) closeSheet(); } } }, box);
    follow(box, { claim: (dx, dy) => box.scrollTop <= 0 && dy > 0, begin: (ax, dx, dy) => ax === 'y' && dy > 0 && box.scrollTop <= 0,
      move: (dx, dy) => { box.style.transition = 'none'; box.style.transform = `translateY(${Math.max(0, dy)}px)`; },
      end: (dx, dy, vx, vy) => { box.style.transition = ''; if (dy > 90 || vy > .5) { box.style.transform = 'translateY(100%)'; setTimeout(() => back.remove(), 180); } else box.style.transform = ''; } });
    layer.append(back);
    return box;
  }
  // Asks for a line of text. It sits at the top, clear of the keyboard.
  function ask(title, hint, yes, run) {
    closeSheet();
    const input = el('input', { className: 'field', type: 'text', placeholder: hint, 'aria-label': title, maxLength: 150, autocomplete: 'off', enterKeyHint: 'done' });
    const done = () => { const v = input.value.trim(); if (!v) { input.focus(); return; } input.blur(); closeSheet(); run(v); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
    const back = el('div', { id: 'sheet', className: 'ask', on: { click: (e) => { if (e.target === back) closeSheet(); } } }, el('div', { role: 'dialog', 'aria-label': title }, el('h2', {}, title), input, el('div', { className: 'btns' }, button('Cancel', closeSheet, 'quiet'), button(yes, done))));
    layer.append(back);
    input.focus();
  }
  function closeSheet() { const s = layer.querySelector('#sheet'); if (s) s.remove(); }

  // ---------- playlists ----------
  const stale = (id) => { stacks.library.forEach((s) => { s.done = 0; }); if (id) Object.values(stacks).flat().forEach((s) => { if (s.ep && s.ep.browseId === 'VL' + id) s.done = 0; }); };
  async function addTo(list, what) {
    try {
      const d = await api('/browse/edit_playlist', { playlistId: list.id, actions: [what.videoId ? { action: 'ACTION_ADD_VIDEO', addedVideoId: what.videoId, dedupeOption: 'DEDUPE_OPTION_CHECK' } : { action: 'ACTION_ADD_PLAYLIST', addedFullListId: what.playlistId }] });
      if (d.status && d.status !== 'STATUS_SUCCEEDED') { toast(`Not added. It may already be in ${list.title}`); return; }
      stale(list.id); toast(`Saved to ${list.title}`);
    } catch (e) { toast('Could not save it'); }
  }
  // what: { videoId } or { playlistId } for a whole album or playlist, or nothing for an empty one
  const newPlaylist = (what) => ask('New playlist', 'Name', 'Create', async (name) => {
    try {
      const d = await api('/playlist/create', { title: name, privacyStatus: 'PRIVATE', ...(what.videoId ? { videoIds: [what.videoId] } : what.playlistId ? { sourcePlaylistId: what.playlistId } : {}) });
      if (!d.playlistId) throw new Error('refused');
      stale(); toast(what.videoId || what.playlistId ? `Saved to ${name}` : `Created ${name}`);
      if (shown && shown.name === 'library') load(shown, true);
    } catch (e) { toast('Could not create the playlist'); }
  });
  async function saveTo(what) {
    const box = sheet('Save to playlist', [{ title: 'New playlist', icon: 'plus', run: () => newPlaylist(what) }]), wait = el('div', { className: 'note', role: 'status' }, 'Loading your playlists');
    box.append(wait);
    try {
      const d = await api('/playlist/get_add_to_playlist', { excludeWatchLater: true, ...(what.videoId ? { videoIds: [what.videoId] } : { playlistId: what.playlistId }) });
      const seen = new Set(), lists = find(d, ['playlistAddToOptionRenderer']).map(([, p]) => ({ id: p.playlistId, title: text(p.title) })).filter((p) => p.id && p.title && !seen.has(p.id) && seen.add(p.id));
      wait.remove();
      box.append(...lists.map((p) => line1({ title: p.title, icon: 'library', run: () => addTo(p, what) })));
    } catch (e) { wait.textContent = 'Could not load your playlists.'; }
  }

  // ---------- artists you don't want to hear ----------
  let blocked = store.get('blocked', []), pass = [], byHand = '', guarded = '', skipped = 0;
  const isBlocked = (list) => (list || []).some((a) => blocked.some((b) => b.id === a.id));
  const welcome = (it) => !blocked.length || !(isBlocked(it.artists) || isBlocked([{ id: ((it.ep || {}).browseEndpoint || {}).browseId }]));
  const setBlocked = (list) => { blocked = list; store.set('blocked', list); guarded = ''; pass = []; byHand = ''; keep(); };
  function allow(a) { a = blocked.find((b) => b.id === a.id) || a; setBlocked(blocked.filter((b) => b.id !== a.id)); toast(`${a.name} can play again`); }
  async function block1(a) {
    if (!a.name) { try { const d = await api('/browse', { browseId: a.id }); a = { ...a, name: text((first(d.header, 'title')) || '') || 'This artist' }; } catch (e) { toast('Could not look up the artist'); return; } }
    const old = blocked; setBlocked([...blocked.filter((b) => b.id !== a.id), { id: a.id, name: a.name }]); toast(`${a.name} won’t play`, () => setBlocked(old));
  }
  function blockLine(list) {
    if (!list || !list.length) return null;
    const off = list.filter((a) => isBlocked([a]));
    if (off.length) return { title: `Allow ${off[0].name || 'this artist'} again`, icon: 'ban', run: () => allow(off[0]) };
    return { title: list.length > 1 ? 'Don’t play an artist' : `Don’t play ${list[0].name || 'this artist'}`, icon: 'ban', run: () => (list.length > 1 ? sheet('Don’t play', list.map((a) => ({ title: a.name, icon: 'ban', run: () => block1(a) }))) : block1(list[0])) };
  }
  // The queue's entry for a video, also when it plays as its video or song twin.
  const entryOf = (id) => { const st = queueStore(), l = st ? st.getState().queue.items || [] : []; return l.find((x) => inner(x).videoId === id) || l.find((x) => x.playlistPanelVideoWrapperRenderer && JSON.stringify(x.playlistPanelVideoWrapperRenderer.counterpart || '').includes(id)); };
  function guard(id) {
    if (!blocked.length || pending || resuming) return;
    const st = queueStore(), q = st && st.getState().queue, bad = (x) => artistsIn(inner(x).longBylineText).some((a) => isBlocked([a]) && !pass.includes(a.id));
    if (q && (q.automixItems || []).some(bad)) { setAutoplay(q.automixItems.filter((x) => !bad(x))); queueKey = ''; }
    if (!id || id === guarded) return;
    const x = entryOf(id);
    if (!x) return;
    guarded = id;
    if (!bad(x) || byHand === id || byHand === inner(x).videoId) { skipped = 0; return; }
    skipped += 1;
    if (skipped > 10) { skipped = 0; call('pauseVideo'); toast('Only blocked artists are left in this queue'); return; }
    press('.next-button');
  }

  // ---------- picking up where you left off ----------
  // saved: the last song, its position and the queue, until something plays again.
  let saved = store.get('last', null), resuming = null, savedAt = 0, savedKey = '';
  if (saved && !saved.id) saved = null;
  if (saved) saved.list = store.get('last-queue', []);
  const waiting = () => !!saved && !(call('getVideoData') || {}).video_id && !pending;
  // i: a place in the saved queue, or -1 for the song itself
  function resume(i = -1) {
    const s = saved, x = s && i >= 0 ? inner(s.list[i] || {}) : null;
    if (!s || (i >= 0 && !x.videoId)) return;
    const it = x ? { id: x.videoId, title: text(x.title), sub: text(x.shortBylineText || x.longBylineText), img: cover(x.thumbnail), artists: artistsIn(x.longBylineText) } : s;
    start({ title: it.title, sub: it.sub, img: it.img, artists: it.artists, quiet: true, ep: { watchEndpoint: { videoId: it.id } } });
    restore(s, i, it.id);
  }
  function restore(s, i, id) {
    resuming = { id, t: i >= 0 ? 0 : s.t, d: s.d, own: s.list.slice(i + 1, Math.max(i + 1, s.own)), auto: s.list.slice(Math.max(i + 1, s.own)), at: Date.now() };
  }
  // Moving to another place by hand wins over the remembered one.
  const seek = (t) => { if (resuming) resuming.t = 0; call('seekTo', t, true); };
  // Puts the old queue and position back once the page has loaded the song.
  function rebuild(id) {
    const r = resuming, st = queueStore(), q = st && st.getState().queue, age = Date.now() - r.at;
    if (id !== r.id && age > 25000) { resuming = null; return; }
    if (id !== r.id || !q || !(q.items || []).length) return;
    r.seen = r.seen || Date.now();
    // The page first lists the song alone and adds its own suggestions a moment later.
    if (!r.queued && ((q.automixItems || []).length || q.items.length > 1 || Date.now() - r.seen > 2500)) {
      r.queued = true;
      if (r.own.length || r.auto.length) {
        for (let i = q.items.length - 1; i > position(); i -= 1) st.dispatch({ type: 'REMOVE_ITEM', payload: i });
        if (r.own.length) put1(r.own, position() + 1);
        if (r.auto.length) st.dispatch({ type: 'REPLACE_AUTOMIX_ITEMS', payload: { automixItems: r.auto, nextQueueItemId: st.getState().queue.nextQueueItemId, shouldAssignIds: true } });
        queueKey = '';
      }
    }
    if (!r.placed && call('getPlayerState') === 1) { r.placed = true; if (r.t && (call('getCurrentTime') || 0) < r.t - 3) call('seekTo', r.t, true); }
    if (r.queued && r.placed) resuming = null;
  }
  const slim = (x) => JSON.parse(JSON.stringify(x, (k, v) => (/^(trackingParams|clickTrackingParams|loggingDirectives|selected|queueItemId)$/.test(k) ? undefined : v)));
  function remember(id, now) {
    if (!id || pending || resuming || (!now && Date.now() - savedAt < 4000)) return;
    const c = current();
    if (!c || c.waiting || c.id !== id) return;
    savedAt = Date.now();
    const up = upcoming(), list = up.list.slice(0, 40), key = up.own + '|' + list.map((x) => inner(x).videoId).join();
    store.set('last', { id, title: c.title, sub: c.sub, img: c.img, artist: c.artist, artists: c.artists, t: Math.floor(call('getCurrentTime') || 0), d: Math.floor(call('getDuration') || 0), own: Math.min(up.own, 40) });
    if (key !== savedKey) { savedKey = key; store.set('last-queue', list.map(slim)); }
  }
  // Runs twice a second, and along with the music while the app is in the background.
  function keep(now) {
    const id = (call('getVideoData') || {}).video_id;
    if (resuming) rebuild(id);
    if (id && !pending && saved && !resuming) { if (id === saved.id) { known[id] = known[id] || saved; restore(saved, -1, id); } saved = null; } // the page may reopen the last song by itself
    guard(id);
    remember(id, now === true);
  }

  // ---------- what you play most ----------
  const quick = el('div', { className: 'quick' });
  const weight = (u) => u.n * Math.pow(.5, (Date.now() - u.at) / (14 * 864e5)); // a play counts half after two weeks
  const plainEp = (ep) => { const pick = (o, ...k) => Object.fromEntries(k.filter((x) => o[x]).map((x) => [x, o[x]])); return ep.browseEndpoint ? { browseEndpoint: pick(ep.browseEndpoint, 'browseId', 'params') } : ep.watchPlaylistEndpoint ? { watchPlaylistEndpoint: pick(ep.watchPlaylistEndpoint, 'playlistId', 'params') } : { watchEndpoint: pick(ep.watchEndpoint, 'videoId', 'playlistId', 'params') }; };
  const useKey = (ep) => (ep.browseEndpoint || {}).browseId || (ep.watchPlaylistEndpoint || {}).playlistId || (ep.watchEndpoint || {}).videoId;
  function count(it) {
    // A song played from an album, artist or playlist counts for that page.
    const u = shown && shown.name === 'page' && shown.about ? shown.about : it;
    if (!u.title || !u.ep || !useKey(u.ep)) return;
    const k = useKey(u.ep), all = store.get('uses', []), old = all.find((x) => x.k === k);
    const img = (typeof u.img === 'string' ? u.img : cover(u.img, 120)).replace(/=w\d+-h\d+/, '=w120-h120');
    const next = { k, title: u.title, sub: (u.sub || '').slice(0, 80), img, ep: plainEp(u.ep), round: !!u.round, talk: isTalk(u), artists: u.artists || [], n: (old ? weight(old) : 0) + 1, at: Date.now() };
    store.set('uses', [next, ...all.filter((x) => x.k !== k)].sort((a, b) => weight(b) - weight(a)).slice(0, 60));
    drawQuick();
  }
  function drawQuick() {
    const all = store.get('uses', []).filter((u) => welcome(u) && isTalk(u) === !!stacks.home[0].talk).sort((a, b) => weight(b) - weight(a)).slice(0, 6), list = all.slice(0, all.length - (all.length % 2));
    quick.hidden = !list.length;
    quick.replaceChildren(...list.map((u) => {
      const b = el('button', { type: 'button', on: { click: () => start(u) } }, picture(u.img), el('span', {}, u.title));
      onHold(b, () => openMenu(u, [{ title: 'Remove this shortcut', icon: 'trash', run: () => { store.set('uses', store.get('uses', []).filter((x) => x.k !== u.k)); drawQuick(); } }]));
      return b;
    }));
  }

  // ---------- queue ----------
  const queueStore = () => { const q = (app() || {}).queue, s = q && q.store; return s ? (s.store && s.store.getState ? s.store : s) : null; };
  // The stored index can be wrong on albums; the queue's own answer is not.
  const position = () => { const q = (app() || {}).queue; let n = -1; try { n = q.getCurrentItemIndex(); } catch (e) { /* use the stored one */ } return n >= 0 ? n : Math.max(0, queueStore().getState().queue.selectedItemIndex || 0); };
  const inner = (x) => x.playlistPanelVideoRenderer || (((x.playlistPanelVideoWrapperRenderer || {}).primaryRenderer || {}).playlistPanelVideoRenderer) || {};
  const put1 = (list, index) => { const st = queueStore(); st.dispatch({ type: 'ADD_ITEMS', payload: { nextQueueItemId: st.getState().queue.nextQueueItemId, index, items: list, shuffleEnabled: false, shouldAssignIds: true } }); };
  const setAutoplay = (list) => { const st = queueStore(); st.dispatch({ type: 'REPLACE_AUTOMIX_ITEMS', payload: { automixItems: list, nextQueueItemId: st.getState().queue.nextQueueItemId, shouldAssignIds: false } }); };
  const changed = () => { queueKey = ''; tick(); };
  // What comes next: your own queue first, then the songs autoplay picked. own = how many are yours.
  function upcoming() {
    const st = queueStore(), q = st && st.getState().queue;
    if (!q || !(q.items || []).length) return { list: [], own: 0, at: 0 };
    const at = position(), mine = q.items.slice(at + 1), auto = q.autoplay === false ? [] : q.automixItems || [];
    return { list: [...mine, ...auto], own: mine.length, at };
  }
  async function enqueue(target, next, it) {
    const st = queueStore(), state = st && st.getState().queue;
    if (!state || !(state.items || []).length) { if (it && playable(it.ep)) start(it); else if (target.onEmptyQueue) navigate(target.onEmptyQueue); return; }
    toast(next ? 'Adding as next' : 'Adding to queue');
    try {
      const d = await api('/music/get_queue', { queueContextParams: state.queueContextParams, queueInsertPosition: next ? 'INSERT_AFTER_CURRENT_VIDEO' : 'INSERT_AT_END', ...(target.videoId ? { videoIds: [target.videoId] } : { playlistId: target.playlistId }) });
      const good = (x) => !!x && !!inner(x).title && !inner(x).unplayableText;
      let list = (d.queueDatas || []).map((x) => x.content).filter(good);
      // Sometimes that call answers with an empty shell. The playback call knows the song then.
      if (!list.length && target.videoId) list = find(await api('/next', { enablePersistentPlaylistPanel: true, isAudioOnly: true, videoId: target.videoId, playlistId: 'RDAMVM' + target.videoId }), ['playlistPanelVideoRenderer']).filter(([, v]) => v.videoId === target.videoId).slice(0, 1).map(([k, v]) => ({ [k]: { ...v, selected: false } })).filter(good);
      if (!list.length) throw new Error('empty');
      const now = st.getState().queue, index = next ? position() + 1 : now.items.length, before = now.items.length;
      put1(list, index);
      const ids = st.getState().queue.items.slice(index, index + list.length);
      if (st.getState().queue.items.length === before) throw new Error('refused');
      changed();
      const many = list.length > 1 ? `${list.length} songs ` : '';
      toast(next ? (many ? many + 'play next' : 'Plays next') : many ? many + 'added to queue' : 'Added to queue', () => { ids.forEach((x) => { const i = st.getState().queue.items.indexOf(x); if (i > position()) st.dispatch({ type: 'REMOVE_ITEM', payload: i }); }); changed(); });
    } catch (e) { toast('Could not add it to the queue'); }
  }
  // Takes one entry out of the coming songs and gives it back.
  function takeOut(i) {
    const st = queueStore(), { list, own, at } = upcoming(), x = list[i];
    if (!x) return null;
    if (i < own) {
      const q = app().queue, n = st.getState().queue.items.length;
      try { if (q.serverQueuesEnabled && q.removeItem) q.removeItem(x); } catch (e) { /* done below */ }
      if (st.getState().queue.items.length === n) st.dispatch({ type: 'REMOVE_ITEM', payload: at + 1 + i });
    } else st.dispatch({ type: 'REMOVE_AUTOMIX_ITEM', payload: i - own });
    return x;
  }
  // mine: whether it goes into your own queue or among the autoplay songs.
  function putIn(x, i, mine) {
    const { list, own, at } = upcoming();
    if (mine) put1([x], at + 1 + Math.min(i, own)); else { const auto = list.slice(own); auto.splice(i - own, 0, x); setAutoplay(auto); }
  }
  function drop(i) { const mine = i < upcoming().own, x = takeOut(i); if (!x) return; changed(); toast('Removed from queue', () => { putIn(x, i, mine); changed(); }); }
  function move(from, to) {
    const own = upcoming().own;
    if (from === to) return;
    if (from < own && to < own) { const { at } = upcoming(); queueStore().dispatch({ type: 'MOVE_ITEM', payload: { fromIndex: at + 1 + from, toIndex: at + 1 + to } }); changed(); return; }
    const left = own - (from < own ? 1 : 0), x = takeOut(from);
    if (x) putIn(x, to, to <= left);
    changed();
  }
  function clearQueue() {
    const st = queueStore(), { list, own, at } = upcoming(), mine = list.slice(0, own), auto = list.slice(own);
    for (let i = own; i > 0; i -= 1) st.dispatch({ type: 'REMOVE_ITEM', payload: at + i });
    setAutoplay([]);
    changed();
    toast('Queue cleared', () => { if (mine.length) put1(mine, upcoming().at + 1); setAutoplay(auto); changed(); });
  }
  const queueTarget = (it) => { const m = (it.menu || []).map((x) => ((Object.values(x)[0] || {}).serviceEndpoint || {}).queueAddEndpoint).find((e) => e && e.queueTarget); const id = it.id || ((it.ep || {}).watchEndpoint || {}).videoId; return m ? m.queueTarget : id ? { videoId: id } : null; };
  // The entries of YouTube Music's own menu that work here.
  function choices(it) {
    const out = [];
    for (const m of it.menu || []) {
      const v = Object.values(m)[0] || {}, ep = v.navigationEndpoint || v.serviceEndpoint || {}, kind = (v.icon || {}).iconType || '', title = text(v.text);
      if (!title) continue;
      if (ep.queueAddEndpoint) { const next = /AFTER_CURRENT/.test(ep.queueAddEndpoint.queueInsertPosition || ''); out.push({ title, icon: next ? 'playnext' : 'queue', run: () => enqueue(ep.queueAddEndpoint.queueTarget || {}, next, it) }); }
      else if (playable(ep)) out.push({ title, icon: /SHUFFLE/.test(kind) ? 'shuffle' : 'radio', run: () => start({ ...it, ep, id: '' }) });
      else if (ep.browseEndpoint && /^(ALBUM|ARTIST)$/.test(kind)) out.push({ title, icon: kind.toLowerCase(), run: () => show({ name: 'page', ep: ep.browseEndpoint }) });
    }
    out.sort((a, b) => (/^(playnext|queue)$/.test(b.icon) ? 1 : 0) - (/^(playnext|queue)$/.test(a.icon) ? 1 : 0));
    const id = it.id || ((it.ep || {}).watchEndpoint || {}).videoId, list = (queueTarget(it) || {}).playlistId;
    if (loggedIn() && (id || list)) out.push({ title: 'Save to playlist', icon: 'save', run: () => saveTo(id ? { videoId: id } : { playlistId: list }) });
    for (const m of it.menu || []) {
      const v = Object.values(m)[0] || {}, edit = (v.serviceEndpoint || {}).playlistEditEndpoint;
      if (edit && /^PL/.test(edit.playlistId || '') && (edit.actions || []).some((a) => /REMOVE_VIDEO/.test(a.action))) out.push({ title: text(v.text), icon: 'trash', run: async () => {
        try {
          const d = await api('/browse/edit_playlist', { playlistId: edit.playlistId, actions: edit.actions });
          if (d.status && d.status !== 'STATUS_SUCCEEDED') throw new Error('refused');
          if (it.gone) it.gone();
          stacks.library.forEach((s) => { if (s !== shown) s.done = 0; }); toast('Removed from playlist');
        } catch (e) { toast('Could not remove it'); }
      } });
    }
    // Some rows name no artist, but their menu leads to one.
    const lead = (it.menu || []).map((m) => Object.values(m)[0] || {}).find((v) => (v.icon || {}).iconType === 'ARTIST'), aid = (((lead || {}).navigationEndpoint || {}).browseEndpoint || {}).browseId;
    const off = blockLine((it.artists || []).length ? it.artists : /^UC/.test(aid || '') ? [{ id: aid, name: '' }] : null);
    if (off) out.push(off);
    if (id && navigator.share) out.push({ title: 'Share', icon: 'share', run: () => navigator.share({ title: it.title, url: `https://music.youtube.com/watch?v=${id}` }).catch(() => {}) });
    return out;
  }
  const openMenu = (it, extra = []) => sheet(it.title, [...extra, ...choices(it)], el('div', { className: 'song plain' }, el('div', { className: 'in' }, el('div', { className: 'go' }, cover(it.img) || typeof it.img === 'string' ? picture(it.img, 120) : null, el('span', { className: 'x' }, names(it))))));
  const more3 = (it, cls = '') => iconButton('dots', `More for ${it.title}`, () => openMenu(it), cls);
  // Keep a finger on it: opens the menu, and the tap that follows is ignored.
  function onHold(node, run) {
    let timer = 0, fired = false, x = 0, y = 0;
    node.addEventListener('touchstart', (e) => { const t = e.touches[0]; x = t.clientX; y = t.clientY; fired = false; clearTimeout(timer); timer = setTimeout(() => { fired = true; run(); }, 480); }, { passive: true });
    node.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (Math.hypot(t.clientX - x, t.clientY - y) > 8) clearTimeout(timer); }, { passive: true });
    node.addEventListener('touchend', (e) => { clearTimeout(timer); if (fired && e.cancelable) e.preventDefault(); });
    node.addEventListener('touchcancel', () => clearTimeout(timer));
    node.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  // Slide a row aside to do something with it. right and left: { icon, label, bad, run }
  function onSwipe(row, body, right, left) {
    let label = null, armed = false;
    row.classList.add('can');
    follow(row, {
      begin: (ax, dx) => ax === 'x' && !!(dx > 0 ? right : left),
      move: (dx) => {
        const d = dx > 0 ? right : left, side = dx > 0 ? 'r' : 'l';
        if (!d) { body.style.transform = ''; if (label) { label.remove(); label = null; } return; }
        if (!label || label.dataset.side !== side) { if (label) label.remove(); label = el('div', { className: `do ${side}${d.bad ? ' bad' : ''}` }, icon(d.icon), d.label); label.dataset.side = side; row.prepend(label); }
        armed = Math.abs(dx) > 72;
        label.classList.toggle('go1', armed);
        body.style.transition = 'none'; body.style.transform = `translateX(${armed ? Math.sign(dx) * (72 + (Math.abs(dx) - 72) * .6) : dx}px)`;
      },
      end: (dx) => {
        const d = dx > 0 ? right : left, l = label, go1 = armed && !!d && !!dx;
        label = null; armed = false;
        body.style.transition = 'transform .2s cubic-bezier(.2,.85,.25,1)'; body.style.transform = go1 && d.bad ? 'translateX(-100%)' : '';
        setTimeout(() => { if (l) l.remove(); if (go1 && d.bad) d.run(); }, 200);
        if (go1 && !d.bad) d.run();
      },
    });
  }

  // ---------- pieces of a screen ----------
  let pending = null; // what was just tapped, shown until the player catches up
  function start(it) {
    if (!it.ep) return;
    if (playable(it.ep)) {
      resuming = null; guarded = ''; skipped = 0;
      pass = (it.artists || []).map((a) => a.id); // asked for by hand, so it may play
      byHand = (it.ep.watchEndpoint || {}).videoId || '';
      if (!it.quiet) count(it);
      const id = (it.ep.watchEndpoint || {}).videoId, img = typeof it.img === 'string' ? it.img : cover(it.img);
      if (id) known[id] = { title: it.title, sub: it.sub, img, artists: it.artists };
      const was = (call('getVideoData') || {}).video_id;
      if (!id || id !== was) pending = { id, was, title: it.title, sub: it.sub || '', img, at: Date.now() };
      navigate(it.ep);
      tick();
      return;
    }
    if (it.ep.browseEndpoint) show({ name: 'page', ep: it.ep.browseEndpoint, title: it.title, img: it.img });
  }
  const names = (it) => [el('span', { className: 't' }, it.title), it.sub && el('span', { className: 's' }, it.sub)];
  function card(it) { const n = el('button', { type: 'button', className: 'card' + (it.round ? ' round' : ''), on: { click: () => start(it) } }, picture(it.img, 400), names(it)); if (choices(it).length) onHold(n, () => openMenu(it)); return n; }
  function song(it, still) {
    const id = it.id || ((it.ep || {}).watchEndpoint || {}).videoId || '', dots = choices(it).length > 0, target = queueTarget(it);
    const go1 = el('button', { type: 'button', className: 'go', on: { click: () => start(it) } }, cover(it.img) ? picture(it.img, 120) : it.index && el('span', { className: 'n' }, it.index), el('span', { className: 'x' }, names(it)), it.length && el('time', {}, it.length));
    const body = el('div', { className: 'in' }, go1, dots && more3(it));
    const n = el('div', { className: 'song' + (it.round ? ' round' : '') + (dots ? '' : ' plain') + (it.episode ? ' ep' : '') + (id && id === ui.id ? ' on' : '') }, body);
    if (id) n.dataset.id = id;
    it.gone = () => n.remove();
    if (dots) onHold(go1, () => openMenu(it));
    if (target && !still) onSwipe(n, body, { icon: 'playnext', label: 'Play next', run: () => enqueue(target, true, it) }, { icon: 'queue', label: 'Add to queue', run: () => enqueue(target, false, it) });
    return n;
  }
  const tip = () => (store.get('tip', false) ? null : (() => { const n = el('div', { className: 'tip' }, el('span', {}, 'Swipe a song right to play it next, left to add it to the queue.'), iconButton('close', 'Got it', () => { store.set('tip', true); n.remove(); })); return n; })());
  const heading = (s) => s.title && (s.all ? el('div', { className: 'h' }, el('h2', {}, s.title), el('button', { type: 'button', 'aria-label': `See all: ${s.title}`, on: { click: () => show({ name: 'page', ep: s.all.browseEndpoint, title: s.title }) } }, 'See all')) : el('h2', {}, s.title));
  const tiles = (s, max = 999) => el('section', {}, heading(s), el('div', { className: 'tiles', style: s.title ? '' : 'padding-top:16px' }, s.list.slice(0, max).map((i) => { const b = el('button', { type: 'button', on: { click: () => start(i) } }, el('span', {}, i.title)); if (i.color) b.style.setProperty('--c', i.color); return b; })));
  const listShelf = (s) => s.list[0].tile ? tiles(s) : el('section', {}, heading(s), s.cards && !s.rows ? el('div', { className: 'row' }, s.list.map(card)) : s.list.map((i) => song(i)));
  // On Home: covers side by side, and songs in columns of four.
  function homeShelf(s) {
    if (s.list.length && s.list[0].tile) return tiles(s, 8);
    s.list = s.list.filter(welcome);
    if (!s.list.length) return el('section', {});
    if (!s.rows || s.list.length < 4) return el('section', { style: s.title ? '' : 'padding-top:16px' }, heading(s), el('div', { className: 'row' }, s.list.map(card)));
    const cols = [];
    for (let i = 0; i < s.list.length; i += 4) cols.push(el('div', { style: 'min-width:0' }, s.list.slice(i, i + 4).map((x) => song(x, true))));
    return el('section', {}, heading(s), el('div', { className: 'cols' }, cols));
  }
  const gridShelf = (s) => (s.cards && !s.rows ? el('section', {}, heading(s), el('div', { className: 'grid', style: s.title ? '' : 'padding-top:16px' }, s.list.map(card))) : el('section', { style: s.title ? '' : 'padding-top:8px' }, heading(s), s.list.map((i) => song(i))));
  const chipRow = (list) => el('div', { className: 'chips' }, list.map((c) => { const b = el('button', { type: 'button', className: 'chip', on: { click: c.run } }, c.title); b.setAttribute('aria-pressed', String(!!c.on)); return b; }));
  function note(msg, ...kids) { const [say, details] = msg.split(' Details: '); return el('div', { className: 'note' }, el('p', {}, say), details && el('small', {}, 'Details: ' + details), kids.length ? el('div', { className: 'btns' }, kids) : null); }
  const button = (label, run, cls = '') => el('button', { type: 'button', className: 'main ' + cls, on: { click: run } }, label);
  const title = (t) => el('div', { className: 'head' }, el('h1', {}, t));
  const loggedIn = () => { try { return !!window.ytcfg.get('LOGGED_IN'); } catch (e) { return false; } };
  const signIn = () => button('Sign in', () => { const a = $('a.sign-in-link'); if (a) location.href = a.href; else original(true); });
  const block = (w, h, css = '') => el('div', { className: 'sk', style: `width:${w};height:${h};${css}` });
  const SKELETON = {
    rows: () => Array.from({ length: 8 }, (_, i) => el('div', { className: 'skrow' }, block('48px', '48px', 'flex:none'), el('div', { style: 'flex:1' }, block(`${70 - (i % 3) * 14}%`, '14px'), block(`${44 - (i % 2) * 12}%`, '11px', 'margin-top:7px')))),
    grid: () => [el('div', { className: 'grid', style: 'padding-top:16px' }, Array.from({ length: 6 }, () => el('div', {}, block('100%', 'auto', 'aspect-ratio:1'), block('70%', '13px', 'margin-top:9px'))))],
    home: () => [block('100%', 'min(340px, 48vh)', 'border-radius:0'), el('div', { className: 'chips' }, [92, 110, 100, 120].map((w) => block(w + 'px', '40px', 'flex:none;border-radius:20px'))), block('45%', '18px', 'margin:28px 16px 14px'), el('div', { className: 'row', style: 'overflow:hidden' }, [0, 1, 2].map(() => block('148px', '148px', 'flex:none')))],
    sub: () => [el('div', { className: 'head under' }, block('60%', '32px')), ...SKELETON.grid()],
    page: () => [block('100%', 'min(340px, 48vh)', 'border-radius:0;margin-bottom:76px'), ...SKELETON.rows()],
  };

  // ---------- screens ----------
  // Each gives its fixed top part (head), its content (body) and what stands in while loading (wait).
  const TALK = 'ggNCSgQIDBADSgQICRABSgQICBABSgQIBBABSgQIBxABSgQIDhABSgQIAxABSgQIBhABSgQIChABSgQIDRABSgQIBRAB'; // YouTube Music's own Podcasts filter
  const SCREENS = {
    home: {
      fresh: 30, wait: (s) => (s.talk ? 'rows' : 'home'),
      // Music and podcasts are two separate halves.
      head: (s) => [el('div', { className: 'kinds' }, [['Music', false], ['Podcasts', true]].map(([t, talk]) => { const b = el('button', { type: 'button', on: { click: () => { if (!!s.talk !== talk || s.params) replace({ name: 'home', talk }); } } }, t); b.setAttribute('aria-pressed', String(!!s.talk === talk)); return b; }))],
      async body(s) {
        const params = s.talk ? store.get('talk', TALK) : s.params;
        const d = await api('/browse', { browseId: 'FEmusic_home', ...(params ? { params } : {}) });
        const keepOf = (x) => ({ ...x, list: x.list.filter((i) => welcome(i) && (s.talk || !isTalk(i))) });
        const all = sections(d).map(keepOf).filter((x) => x.list.length), out = [];
        const moods = chips(d).filter((c) => c.ep.browseEndpoint), talk = moods.find((c) => /podcast/i.test(c.title));
        if (talk && !talk.on && !s.params) store.set('talk', talk.ep.browseEndpoint.params);
        const top = !s.talk && (all.find((x) => x.cards && !x.rows) || all[0]);
        if (top) {
          const it = top.list[0];
          out.push(el('button', { type: 'button', className: 'hero', on: { click: () => start(it) } }, picture(it.img, 1080), el('span', {}, el('b', {}, top.title || 'For you'), el('strong', {}, it.title))));
          top.list = top.list.slice(1);
        }
        if (!s.talk && moods.length) out.push(chipRow(moods.filter((c) => c !== talk).map((c) => ({ title: c.title, on: c.on, run: () => replace({ name: 'home', params: c.on ? '' : c.ep.browseEndpoint.params }) }))));
        if (!s.params) { drawQuick(); out.push(quick); }
        if (!loggedIn()) out.push(note('You are not signed in, so this is not your own home page.', signIn()));
        s.add = (x) => homeShelf(keepOf(x)); s.more = more(d);
        const box = el('div', { className: 'apart' }, all.filter((x) => x.list.length).map(homeShelf));
        s.into = box;
        return [...out, all.length ? box : note('Nothing here right now.')];
      },
    },
    search: { still: true, body(s) {
      const results = el('div');
      const input = el('input', { className: 'field', type: 'search', placeholder: 'Songs, albums, artists', value: s.query || '', autocomplete: 'off', enterKeyHint: 'search', 'aria-label': 'Search' });
      input.setAttribute('autocorrect', 'off');
      const clear = iconButton('close', 'Clear', () => { input.value = ''; s.query = ''; input.focus(); hint(); });
      let latest = 0, timer;
      const pick = (q) => { input.value = q; run(''); };
      const recent = () => store.get('searches', []);
      const row = (q, ic) => el('button', { type: 'button', className: 'line', on: { click: () => pick(q) } }, icon(ic), el('span', {}, q));
      // New releases, charts and moods, under the empty search field.
      let found = null, foundAt = 0;
      function explore() {
        if (found && Date.now() - foundAt < 36e5) return found;
        const box = found = el('div', {}, ...SKELETON.grid());
        foundAt = Date.now();
        api('/browse', { browseId: 'FEmusic_explore' }).then((d) => {
          const all = sections(d).filter((x) => !x.list[0].episode), links = all.filter((x) => x.list[0].tile && !x.list[0].color).flatMap((x) => x.list).filter((i) => !/non_music/.test(((i.ep || {}).browseEndpoint || {}).browseId || ''));
          box.replaceChildren(...[links.length && chipRow(links.map((i) => ({ title: i.title, run: () => start(i) }))), ...all.filter((x) => !x.list[0].tile || x.list[0].color).map(homeShelf)].filter(Boolean));
        }).catch((e) => { found = null; box.replaceChildren(note(e.message, button('Try again', hint))); });
        return box;
      }
      async function hint() {
        const q = input.value.trim(), mine = ++latest;
        clear.hidden = !input.value;
        s.more = [];
        if (!q) {
          const list = recent();
          results.replaceChildren(...(list.length ? [el('div', { className: 'h' }, el('h2', {}, 'Recent searches'), el('button', { type: 'button', on: { click: () => { store.set('searches', []); hint(); } } }, 'Clear')), ...list.slice(0, 4).map((x) => row(x, 'history'))] : []), explore());
          return;
        }
        try {
          const d = await api('/music/get_search_suggestions', { input: q });
          if (mine !== latest) return;
          const words = find(d, ['searchSuggestionRenderer', 'historySuggestionRenderer']).map(([, x]) => text(x.suggestion)).filter(Boolean);
          results.replaceChildren(el('div', { style: 'padding-top:8px' }, words.slice(0, 7).map((w) => row(w, 'search')), items(d).slice(0, 4).map((i) => song(i))));
        } catch (e) { /* suggestions are optional */ }
      }
      async function run(params) {
        input.blur(); clearTimeout(timer);
        s.query = input.value.trim(); s.params = params; clear.hidden = !s.query;
        const mine = ++latest;
        s.more = [];
        if (!s.query) return hint();
        store.set('searches', [s.query, ...recent().filter((x) => x.toLowerCase() !== s.query.toLowerCase())].slice(0, 8));
        const kept = results.querySelector('.chips');
        results.replaceChildren(...(kept ? [kept] : []), ...SKELETON.rows());
        view.scrollTop = 0;
        try {
          const d = await api('/search', { query: s.query, ...(params ? { params } : {}) });
          if (mine !== latest) return;
          const kinds = chips(d).filter((c) => c.ep.searchEndpoint).map((c) => ({ title: c.title, on: c.on, run: () => run(c.on ? '' : c.ep.searchEndpoint.params) }));
          const list = sections(d);
          results.replaceChildren(...[kinds.length && chipRow(kinds), list.length && tip()].filter(Boolean), ...(list.length ? list.map((x) => listShelf({ ...x, rows: true })) : [note(`Nothing found for “${s.query}”.`)]));
          s.more = more(d); s.add = (x) => listShelf({ ...x, rows: true }); s.into = results;
        } catch (e) { if (mine === latest) results.replaceChildren(note(e.message, button('Try again', () => run(params)))); }
      }
      input.addEventListener('input', () => { clear.hidden = !input.value; clearTimeout(timer); timer = setTimeout(hint, 180); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(''); });
      s.focus = () => input.focus();
      hint();
      return [el('div', { className: 'head' }, el('h1', {}, 'Search'), el('div', { className: 'find' }, icon('search', 20), input, clear)), results];
    } },
    library: {
      fresh: 2, wait: (s) => (/landing|playlists|albums/.test(s.tab || 'landing') ? 'grid' : 'rows'),
      head(s) {
        const tabs = [['Recent', 'FEmusic_library_landing'], ['Liked songs', 'VLLM'], ['Playlists', 'FEmusic_liked_playlists'], ['Albums', 'FEmusic_liked_albums'], ['Artists', 'FEmusic_library_corpus_track_artists']];
        s.tab = s.tab || tabs[0][1];
        return [title('Library'), chipRow(tabs.map(([t, tab]) => ({ title: t, on: tab === s.tab, run: () => replace({ name: 'library', tab }) })))];
      },
      async body(s) {
        if (!loggedIn()) return [note('Sign in to see your library.', signIn())];
        const d = await api('/browse', { browseId: s.tab }), all = sections(d);
        s.more = more(d); s.add = gridShelf;
        const add = s.tab === 'FEmusic_liked_playlists' && el('button', { type: 'button', className: 'line', style: 'margin-top:8px', on: { click: () => newPlaylist({}) } }, icon('plus'), el('span', {}, 'New playlist'));
        return [add, ...(all.length ? all.map(gridShelf) : [note('Nothing here yet.')])];
      },
    },
    history: { fresh: 1, wait: 'rows', head: () => [title('History')], async body(s) {
      if (!loggedIn()) return [note('Sign in to see your history.', signIn())];
      const d = await api('/browse', { browseId: 'FEmusic_history' }), all = sections(d);
      s.more = more(d); s.add = listShelf;
      return all.length ? all.map(listShelf) : [note('Nothing here yet.')];
    } },
    page: { wait: (s) => (/^FE/.test(s.ep.browseId) ? 'sub' : 'page'), async body(s) {
      const d = await api('/browse', { browseId: s.ep.browseId, ...(s.ep.params ? { params: s.ep.params } : {}) });
      const HEADERS = ['musicResponsiveHeaderRenderer', 'musicImmersiveHeaderRenderer', 'musicVisualHeaderRenderer', 'musicDetailHeaderRenderer', 'musicHeaderRenderer'];
      const h = (find(d.header, HEADERS)[0] || find(d.contents, HEADERS)[0] || [])[1] || {};
      const name = text(h.title) || s.title || '', by = text(h.straplineTextOne), byEp = ((h.straplineTextOne || {}).runs || []).map((r) => (r.navigationEndpoint || {}).browseEndpoint).find(Boolean);
      const sub = [text(h.subtitle), text(h.secondSubtitle)].filter(Boolean).join(' • ');
      const all = sections(d), img = cover(h, 1080) || (typeof s.img === 'string' ? s.img : cover(s.img, 1080));
      const menu = (find(h, ['menuRenderer'])[0] || [])[1] || {};
      const play = find(h, ['musicPlayButtonRenderer']).map(([, b]) => b.playNavigationEndpoint).find(playable) || (find(h, ['watchPlaylistEndpoint', 'watchEndpoint']).map(([k, v]) => ({ [k]: v }))[0]);
      const firstSong = (all.find((x) => x.rows) || { list: [] }).list.find((i) => playable(i.ep));
      const artists = /^UC/.test(s.ep.browseId) ? [{ id: s.ep.browseId, name }] : artistsIn(h.straplineTextOne);
      const lead = play ? { title: name, sub: by || sub, img, ep: play, artists } : firstSong;
      const self = { title: name, sub: by || sub, img, menu: menu.items, artists };
      s.about = lead && !/^FE/.test(s.ep.browseId) ? { title: name, sub: by || sub, img, artists, round: /^UC/.test(s.ep.browseId), ep: { browseEndpoint: s.ep } } : null;
      const mix = find(h, ['buttonRenderer', 'menuNavigationItemRenderer']).map(([, b]) => b).find((b) => /SHUFFLE/.test((b.icon || {}).iconType || '') && playable(b.navigationEndpoint));
      for (const x of all) for (const i of x.list) if (by && i.sub === by) i.sub = ''; // the artist is already on top
      // Pages without a picture, such as charts and moods, are laid out like Home.
      const shelf = img ? listShelf : (x) => (x.list[0].tile ? tiles(x) : all.length > 1 ? homeShelf(x) : x.cards && !x.rows ? gridShelf({ ...x, title: '' }) : listShelf(x));
      s.more = more(d); s.add = shelf;
      return [
        img ? el('div', { className: 'hero' }, picture(img), el('span', {}, el('strong', {}, name))) : el('div', { className: 'head under' }, el('h1', {}, name)),
        (by || sub) && el('div', { className: 'meta' }, by && (byEp ? el('button', { type: 'button', on: { click: () => show({ name: 'page', ep: byEp }) } }, by) : el('p', {}, by)), sub && el('p', {}, sub)),
        lead && (img || play || !/^FE/.test(s.ep.browseId)) && el('div', { className: 'lead' }, el('button', { type: 'button', className: 'main', on: { click: () => start(lead) } }, icon('play', 18), 'Play'),
          mix && el('button', { type: 'button', className: 'main quiet', on: { click: () => start({ ...self, ep: mix.navigationEndpoint }) } }, icon('shuffle', 18), 'Shuffle'), choices(self).length > 0 && more3(self)),
        ...(all.length ? all.map(shelf) : [note('Nothing to show here.')]),
      ];
    } },
    settings: { still: true, always: true, body() {
      const line = (ic, label, run, value) => el('button', { type: 'button', className: 'line', on: { click: run } }, icon(ic), el('span', {}, label), value);
      const auto = line('video', 'Show videos in the player', () => { setVideo(!wantVideo); auto.setAttribute('aria-checked', String(wantVideo)); }, el('div', { className: 'switch' }));
      auto.setAttribute('role', 'switch'); auto.setAttribute('aria-checked', String(wantVideo));
      ui.sleepValue = el('em', {}, sleepLeft() || 'Off');
      return [title('Settings'), el('div', { style: 'padding-top:8px' }, line('moon', 'Sleep timer', pickSleep, ui.sleepValue), auto,
        line('ban', 'Blocked artists', () => { if (blocked.length) sheet('Tap an artist to allow it again', blocked.map((a) => ({ title: a.name, icon: 'artist', run: () => { allow(a); load(shown); } }))); else toast('Hold a song and choose “Don’t play”'); }, el('em', {}, blocked.length ? String(blocked.length) : 'None')),
        line('page', 'Show the original YouTube Music', () => original(true)), line('reload', 'Reload', () => location.reload())),
      loggedIn() ? null : note('You are not signed in.', signIn()),
      el('div', { className: 'note' }, el('small', {}, `My Music ${VERSION}`), press2.log.length > 0 && el('small', {}, `Last touches on the picture: ${press2.log.join(' · ')}`))];
    } },
  };

  // ---------- moving between screens ----------
  const TABS = [['home', 'Home'], ['search', 'Search'], ['library', 'Library'], ['history', 'History'], ['settings', 'Settings']];
  const stacks = {};
  for (const [name] of TABS) stacks[name] = [{ name }];
  let tab = 'home', shown = null;
  const top = () => stacks[tab][stacks[tab].length - 1];
  function go(slide) {
    const s = top();
    shown = null; // scroll events from the swap belong to nobody
    if (!s.node) s.node = el('div');
    s.node.className = 'screen' + (slide ? ' in' : '');
    view.replaceChildren(pull, s.node);
    view.scrollTop = s.scroll || 0;
    shown = s;
    nav.querySelectorAll('button').forEach((b) => { if (b.dataset.name === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    backButton.hidden = edge.hidden = stacks[tab].length < 2;
    mark();
    const d = SCREENS[s.name];
    if (!s.done || d.always) load(s);
    else if (d.fresh && Date.now() - s.done > d.fresh * 60000 && view.scrollTop < 40) load(s, true); // refresh quietly
    else grow();
  }
  // quiet: keep what is there until the new content arrives
  async function load(s, quiet) {
    const d = SCREENS[s.name], mine = s.turn = {};
    const head = d.head ? d.head(s) : [];
    if (!quiet && !d.still) { const wait = typeof d.wait === 'function' ? d.wait(s) : d.wait; s.more = []; s.node.replaceChildren(...head, ...SKELETON[wait]()); }
    let out, ok = true;
    try { out = d.still ? d.body(s) : await d.body(s); } catch (e) {
      if (quiet) { if (quiet === 'pulled') toast('Could not refresh'); return; }
      ok = false; out = [note(e.message, button('Try again', () => load(s)), button('Show the original page', () => original(true), 'quiet'))];
    }
    if (s.turn !== mine) return;
    s.node.replaceChildren(...head, ...out.filter(Boolean));
    s.done = ok ? Date.now() : 0;
    if (shown === s) { mark(); grow(); }
  }
  // Loads more when the end of the page comes near.
  async function grow() {
    const s = shown;
    if (!s || s.busy || !s.more || !s.more.length || view.scrollTop + view.clientHeight < view.scrollHeight - 1200) return;
    s.busy = true;
    const list = s.more, turn = s.turn, into = s.into || s.node;
    try {
      const d = await api('/browse', { continuation: list.shift() });
      if (s.turn === turn && s.more === list) {
        const found = sections(d), loose = found.length ? [] : items(d);
        list.unshift(...more(d));
        if (loose.length) found.push({ title: '', list: loose, cards: false, rows: true });
        into.append(...found.map((x) => s.add(x)));
      }
    } catch (e) { list.length = 0; }
    s.busy = false;
    if (shown === s) grow();
  }
  const show = (s) => { closePlayer(); stacks[tab].push(s); go(true); };
  const replace = (s) => { const old = stacks[tab].pop(); s.node = old.node; stacks[tab].push(s); shown = s; view.scrollTop = 0; load(s); };
  const goBack = () => { if (stacks[tab].length > 1) { stacks[tab].pop(); go(); } };
  function openTab(name) {
    closePlayer();
    if (name !== tab) { tab = name; go(); if (name === 'search' && !top().query && top().focus) top().focus(); return; }
    if (stacks[tab].length > 1) { stacks[tab].length = 1; go(); return; }
    if (view.scrollTop > 0) view.scrollTo({ top: 0, behavior: 'smooth' });
    else if (name === 'search') top().focus();
    else if (!SCREENS[name].still) refresh();
  }
  // Lights up the row of the song that is playing.
  function mark() { root.querySelectorAll('.song[data-id]').forEach((n) => n.classList.toggle('on', n.dataset.id === ui.id)); }

  const pull = el('div', { id: 'pull', className: 'ring' });
  const backButton = iconButton('back', 'Back', goBack, 'over'); backButton.id = 'back';
  const edge = el('div', { id: 'edge' });
  async function refresh() {
    const s = shown;
    pull.classList.add('spin'); pull.style.opacity = 1; s.node.style.cssText = 'transition:transform .2s;transform:translateY(52px)';
    await load(s, 'pulled');
    pull.classList.remove('spin'); pull.style.opacity = 0; pull.style.transform = ''; s.node.style.transform = '';
    setTimeout(() => { s.node.style.cssText = ''; }, 220);
  }
  follow(view, {
    claim: (dx, dy) => shown && !SCREENS[shown.name].still && view.scrollTop <= 0 && dy > 0 && dy > Math.abs(dx),
    begin: (ax, dx, dy) => ax === 'y' && dy > 0 && view.scrollTop <= 0 && shown && !SCREENS[shown.name].still && !pull.classList.contains('spin'),
    move: (dx, dy) => { const y = Math.max(0, dy) * .45; shown.node.style.cssText = `transform:translateY(${y}px)`; pull.style.opacity = Math.min(1, y / 60); pull.style.transform = `rotate(${y * 4}deg)`; },
    end: (dx, dy) => { if (dy * .45 > 60) refresh(); else { shown.node.style.cssText = 'transition:transform .2s'; pull.style.opacity = 0; } },
  });
  view.addEventListener('scroll', () => { if (shown) { shown.scroll = view.scrollTop; grow(); } }, { passive: true });
  // Swipe in from the left edge to go back.
  follow(edge, {
    begin: (ax, dx) => ax === 'x' && dx > 0,
    move: (dx) => { shown.node.style.cssText = `transform:translateX(${Math.max(0, dx)}px)`; },
    end: (dx, dy, vx) => { const n = shown.node; if (dx > innerWidth * .33 || vx > .4) { n.style.cssText = 'transition:transform .16s;transform:translateX(100%)'; setTimeout(() => { n.style.cssText = ''; goBack(); }, 160); } else n.style.cssText = 'transition:transform .2s'; },
  });

  // The original page, with a button to come back.
  const back = el('button', { id: 'cin-return', type: 'button', style: 'position:fixed;right:12px;bottom:96px;min-height:48px;padding:0 20px;border:0;border-radius:24px;z-index:2147483000;display:none;align-items:center;background:#ffd166;color:#0b0c0f;font:700 15px/20px -apple-system,sans-serif', on: { click: () => original(false) } }, 'My Music');
  function original(on) { if (on) closePlayer(true); root.style.display = on ? 'none' : ''; back.style.display = on ? 'flex' : 'none'; if (!on) tick(); }

  // ---------- sleep timer ----------
  let sleepAt = 0, sleepSong = '';
  const sleepLeft = () => (sleepSong ? 'End of song' : sleepAt ? `${Math.max(1, Math.ceil((sleepAt - Date.now()) / 60000))} min` : '');
  function pickSleep() {
    const set = (min) => { sleepSong = ''; sleepAt = min ? Date.now() + min * 60000 : 0; toast(min ? `Stops in ${min} minutes` : 'Sleep timer off'); tick(); };
    const now = (call('getVideoData') || {}).video_id;
    sheet('Sleep timer', [{ title: 'Off', run: () => set(0), on: !sleepAt && !sleepSong }, ...[15, 30, 45, 60].map((m) => ({ title: `${m} minutes`, run: () => set(m) })),
      ...(now ? [{ title: 'End of this song', on: !!sleepSong, run: () => { sleepAt = 0; sleepSong = now; toast('Stops after this song'); tick(); } }] : [])]);
  }
  function sleepCheck() {
    const over = sleepSong && (call('getVideoData') || {}).video_id !== sleepSong;
    if (over || (sleepAt && Date.now() >= sleepAt)) { sleepAt = 0; sleepSong = ''; call('pauseVideo'); }
  }

  // ---------- video ----------
  // YouTube's video cannot be moved without stopping it. So it is pinned in place underneath, and this
  // interface gets a window cut out exactly there. A clear shield over the window takes the touches.
  const UNDER = `
html[data-my-music-video] ytmusic-app, html[data-my-music-video] ytmusic-app * { visibility: hidden !important; }
html[data-my-music-video] ytmusic-app #song-video, html[data-my-music-video] ytmusic-app #song-video * { visibility: visible !important; }
html[data-my-music-video] ytmusic-player-page, html[data-my-music-video] ytmusic-player-page #main-panel { transform: none !important; opacity: 1 !important; display: block !important; }
html[data-my-music-video] ytmusic-player-page { z-index: 1000 !important; }
html[data-my-music-video] ytmusic-player #song-video { display: block !important; position: fixed !important; left: 0 !important; top: 0 !important; width: 100vw !important; z-index: 2147482000 !important; padding: 0 !important; margin: 0 !important; box-sizing: border-box !important; background: #000; }
html[data-my-music-video] #song-video #movie_player, html[data-my-music-video] #song-video .html5-video-container, html[data-my-music-video] #song-video > * { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
html[data-my-music-video] #movie_player video { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; object-fit: contain !important; }
html[data-my-music-video] #movie_player > :not(.html5-video-container) { display: none !important; }`;
  let wantVideo = store.get('video', true), finding = false, videoAt = '', nudge = 0;
  const setVideo = (on) => { wantVideo = on; store.set('video', on); placeVideo(); };
  // anyPWA can play the sound alone, always or only on cellular. Then there is no picture to show.
  const soundOnly = () => { const v = $('#movie_player video'); return !pending && !!v && v.readyState > 1 && !v.videoWidth; };
  const hasVideo = () => { const p = $('ytmusic-player'); return !pending && !waiting() && !!p && p.hasAttribute('video-mode') && !/ATV/.test(p.getAttribute('playback-mode') || ''); };
  const shield = el('div', { id: 'shield', style: 'position:fixed;left:0;right:0;top:0;z-index:2147483001;display:none;touch-action:none' });
  function placeVideo() {
    if (!ui.stage) return;
    const off = hasVideo() && soundOnly(), on = wantVideo && hasVideo() && !off, open = root.classList.contains('open-player') || moving;
    root.classList.toggle('video', on);
    const label = finding ? 'Searching' : off ? 'Audio only' : on ? 'Cover' : hasVideo() ? 'Video' : 'Find video';
    if (ui.video.dataset.l !== label) { ui.video.dataset.l = label; ui.video.replaceChildren(icon(on ? 'cover' : 'video', 18), label); }
    ui.full.hidden = !on;
    const b = on && open && root.style.display !== 'none' ? ui.stage.getBoundingClientRect() : null;
    const html = document.documentElement, sv = $('ytmusic-player #song-video');
    if (!b || !sv || b.top >= innerHeight) {
      if (videoAt) { videoAt = ''; html.removeAttribute('data-my-music-video'); root.style.clipPath = ''; shield.style.display = 'none'; if (sv) { sv.style.removeProperty('transform'); sv.style.removeProperty('height'); } }
      return;
    }
    const y = Math.round(b.top), h = Math.round(b.height), w = innerWidth, all = innerHeight, key = [y, h, w, all].join();
    if (key === videoAt && sv.style.height) { // the page may shift it, for instance after turning the phone
      if (moving) return;
      const off = sv.getBoundingClientRect().top - y;
      if (Math.abs(off) < 1) return;
      nudge -= off;
    }
    videoAt = key;
    html.setAttribute('data-my-music-video', '');
    sv.style.setProperty('height', h + 'px', 'important'); sv.style.setProperty('transform', `translate3d(0,${y + nudge}px,0)`, 'important');
    root.style.clipPath = `polygon(evenodd, 0 0, ${w}px 0, ${w}px ${all}px, 0 ${all}px, 0 0, 0 ${y}px, ${w}px ${y}px, ${w}px ${y + h}px, 0 ${y + h}px, 0 ${y}px)`;
    shield.style.height = h + 'px'; shield.style.transform = `translate3d(0,${y}px,0)`; shield.style.display = 'block';
  }
  const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // Album tracks come with a still picture only: look for the video of the same song.
  async function videoButton() {
    if (hasVideo() && soundOnly()) { sheet('Audio only is on', [{ title: 'OK', icon: 'check', run: () => {} }], el('div', { className: 'note', style: 'padding:8px 16px' }, el('p', {}, 'anyPWA is playing the sound without the video. To watch, open Media Controls in anyPWA and pick video.'))); return; }
    if (hasVideo()) { setVideo(!wantVideo); return; }
    const c = current();
    if (!c || finding) return;
    finding = true; placeVideo();
    try {
      const artist = c.sub.split(' • ')[0], data = await api('/search', { query: `${c.title} ${artist}`, params: 'EgWKAQIQAWoKEAkQChAFEAMQBA%3D%3D' }); // the "Videos" filter
      const hits = items(data).filter((i) => i.ep.watchEndpoint && plain(i.title).includes(plain(c.title)));
      const official = (i) => /VIDEO_TYPE_OMV/.test(JSON.stringify(i.ep));
      const hit = hits.find(official) || hits.find((i) => plain(i.sub).includes(plain(artist)));
      if (hit) { setVideo(true); start(hit); } else toast('No video found for this song');
    } catch (e) { toast('Could not search for the video'); }
    finding = false; placeVideo();
  }
  function fullScreen() {
    const v = $('#movie_player video');
    try { (v.webkitEnterFullscreen || v.requestFullscreen).call(v); } catch (e) { toast('Start the video first'); }
  }

  // ---------- opening and closing the player ----------
  let moving = false, frame = 0;
  // Keeps the video glued to its place while the player slides.
  function glide(ms) {
    moving = true; cancelAnimationFrame(frame);
    const end = performance.now() + ms;
    (function step() { placeVideo(); if (performance.now() < end) frame = requestAnimationFrame(step); else { moving = false; placeVideo(); } })();
  }
  function setPlayer(open, now) {
    const was = root.classList.contains('open-player'), dragged = root.classList.contains('drag');
    root.classList.remove('drag');
    root.classList.toggle('open-player', open);
    ui.player.style.transform = '';
    if (now) { moving = false; cancelAnimationFrame(frame); placeVideo(); } else if (was !== open || dragged) glide(400);
    if (open) tick(); else setTimeout(() => { if (!root.classList.contains('open-player')) ui.player.scrollTop = 0; }, 350);
  }
  const openPlayer = () => setPlayer(true);
  function closePlayer(now) { if (ui.player && (root.classList.contains('open-player') || now)) setPlayer(false, now); }
  function dragTo(y) { cancelAnimationFrame(frame); moving = true; root.classList.add('drag'); ui.player.style.transform = `translate3d(0,${Math.max(0, y)}px,0)`; placeVideo(); }
  const release = (dy, vy) => setPlayer(!(dy > innerHeight * .25 || vy > .5));

  // ---------- touch on the picture ----------
  // Tap: play or pause. Double tap: 10 seconds back or on, more with every further tap. Hold a video: double speed.
  // Drag down: close. Swipe up: the queue. Swipe sideways on a cover: next or previous song.
  function effect(...kids) {
    const b = ui.stage.getBoundingClientRect(), old = layer.querySelector('#fx');
    if (old) old.remove();
    const n = el('div', { id: 'fx', style: `top:${b.top}px;height:${b.height}px` }, kids);
    layer.append(n);
    return n;
  }
  const jump = { n: 0, at: 0, side: 0, to: 0, timer: 0 };
  function skip(side) {
    if (waiting()) return;
    const d = call('getDuration') || 0;
    if (jump.side !== side || Date.now() - jump.at > 800) { jump.n = 0; jump.to = call('getCurrentTime') || 0; }
    jump.side = side; jump.at = Date.now(); jump.n += 1;
    jump.to = Math.max(0, Math.min(d ? d - 1 : 1e9, jump.to + side * 10));
    seek(jump.to);
    effect(el('div', { className: 'side ' + (side < 0 ? 'l' : 'r') }, icon(side < 0 ? 'rewind' : 'forward', 34), `${side < 0 ? '-' : '+'}${jump.n * 10} seconds`));
    tick();
  }
  // A double tap is told by where and when the finger comes down, never by how it is lifted:
  // the iPhone may cancel a touch or see a quick tap as a small move.
  const near = 450; // ms from one touch to the next
  const press2 = { at: 0, x: 0, y: 0, skipped: false, log: [] };
  const trace = (what) => { press2.log.push(`${Date.now() % 1e5} ${what}`); if (press2.log.length > 14) press2.log.shift(); };
  function pressed(x, y) {
    const now = Date.now(), side = x < innerWidth / 2 ? -1 : 1;
    const again = now - press2.at < near && Math.hypot(x - press2.x, y - press2.y) < 110, more = now - jump.at < 800 && jump.side === side;
    Object.assign(press2, { at: now, x, y, skipped: again || more });
    trace(press2.skipped ? 'down, skip' : 'down');
    if (!press2.skipped) return false;
    clearTimeout(jump.timer);
    const from = call('getCurrentTime') || 0;
    skip(side);
    setTimeout(() => trace(`${Math.round(from)} to ${Math.round(call('getCurrentTime') || 0)}, state ${call('getPlayerState')}`), 300);
    return true;
  }
  // One tap: play or pause, once it is sure that no second tap follows.
  function tap() {
    clearTimeout(jump.timer);
    jump.timer = setTimeout(() => { trace('pause or play'); const on = call('getPlayerState') === 1; toggle(); effect(el('div', { className: 'mid' }, icon(on ? 'pause' : 'play', 28))); }, Math.max(120, near + 10 - (Date.now() - press2.at)));
  }
  let hold = 0, fast = false;
  const slow = () => { clearTimeout(hold); if (fast) { fast = false; call('setPlaybackRate', 1); const f = layer.querySelector('#fx'); if (f) f.remove(); return true; } return false; };
  const touches = {
    own: true, slop: 26,
    down: (x, y) => { clearTimeout(hold); if (!pressed(x, y) && videoAt) hold = setTimeout(() => { if (call('getPlayerState') !== 1) return; fast = true; call('setPlaybackRate', 2); effect(el('div', { className: 'fast' }, '2× speed')); }, 500); },
    moved: () => { if (!fast) clearTimeout(hold); },
    claim: () => true,
    begin: (ax, dx) => !fast && !press2.skipped && (ax === 'y' || (!root.classList.contains('video') && dx !== 0)),
    move: (dx, dy, a) => {
      if (Math.hypot(dx, dy) > 30) press2.at = 0; // a swipe, not the first of two taps
      if (a.axis === 'y') { if (dy > 0) dragTo(dy); else if (root.classList.contains('drag')) dragTo(0); } else { ui.art.style.cssText = `transform:translateX(${dx}px);opacity:${1 - Math.min(.6, Math.abs(dx) / innerWidth)}`; }
    },
    end: (dx, dy, vx, vy) => {
      if (root.classList.contains('drag')) release(dy, vy);
      else if (Math.abs(dy) > Math.abs(dx)) { if (dy < -40) ui.player.scrollTo({ top: ui.queue.offsetTop - (root.classList.contains('video') ? ui.stage.offsetHeight + 56 : 0), behavior: 'smooth' }); } else swipe(ui.art, dx, vx);
    },
    up: (still, x, y, e) => { const was = slow(); trace(`${e.type}${still ? '' : ' moved'}`); if (e.cancelable) e.preventDefault(); if (still && !was && !press2.skipped) tap(); },
  };
  // Slides out, changes the song, and slides the new one in from the other side.
  function swipe(node, dx, vx) {
    const side = dx < 0 ? -1 : 1, far = Math.abs(dx) > innerWidth * .28 || (Math.abs(vx) > .4 && Math.sign(vx) === side);
    if (!far) { node.style.cssText = 'transition:transform .2s,opacity .2s'; return; }
    node.style.cssText = `transition:transform .16s,opacity .16s;transform:translateX(${side * 100}%);opacity:0`;
    setTimeout(() => {
      step(-side); setTimeout(tick, 60);
      node.style.cssText = `transform:translateX(${-side * 60}%);opacity:0`;
      setTimeout(() => { node.style.cssText = 'transition:transform .22s cubic-bezier(.2,.85,.25,1),opacity .22s'; }, 90);
    }, 160);
  }

  // ---------- player ----------
  const step = (side) => { if (!waiting()) press(side > 0 ? '.next-button' : '.previous-button'); else resume(side > 0 && saved.list.length ? 0 : -1); };
  const toggle = () => { if (waiting()) { resume(); return; } call(call('getPlayerState') === 1 ? 'pauseVideo' : 'playVideo'); setTimeout(tick, 60); };
  const likeBox = () => $('ytmusic-player-page ytmusic-like-button-renderer, ytmusic-player-bar ytmusic-like-button-renderer');
  const put = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  const putIcon = (b, name, label, size) => { if (b.dataset.i !== name) { b.dataset.i = name; b.replaceChildren(icon(name, size)); b.setAttribute('aria-label', label); } };
  function seekBar() {
    const bar = el('div', { id: 'seek', role: 'slider', tabindex: '0', 'aria-label': 'Position', 'aria-valuemin': '0' }, el('i'), el('b'));
    let from = 0, at = 0;
    const len = () => (waiting() ? 0 : call('getDuration') || 0), paint = () => { bar.style.setProperty('--p', at); put(ui.now, time(at * len())); };
    follow(bar, {
      own: true, claim: () => true,
      down: () => { from = at = len() ? (call('getCurrentTime') || 0) / len() : 0; ui.seeking = true; bar.classList.add('held'); },
      begin: (ax) => ax === 'x' && len() > 0,
      move: (dx) => { at = Math.max(0, Math.min(1, from + dx / bar.clientWidth)); paint(); },
      end: (dx) => { if (dx) seek(at * len()); },
      up: (still, x, y, e) => { if (still && len()) { const b = bar.getBoundingClientRect(); at = Math.max(0, Math.min(1, (x - b.left) / b.width)); paint(); seek(at * len()); if (e.cancelable) e.preventDefault(); } bar.classList.remove('held'); setTimeout(() => { ui.seeking = false; }, 400); },
    });
    bar.addEventListener('keydown', (e) => { const k = { ArrowRight: 10, ArrowLeft: -10 }[e.key]; if (k) { seek(Math.max(0, (call('getCurrentTime') || 0) + k)); tick(); } });
    return bar;
  }
  function buildPlayer() {
    ui.miniImg = picture(''); ui.miniT = el('span', { className: 't' }); ui.miniS = el('span', { className: 's' });
    ui.miniPlay = iconButton('play', 'Play', toggle, 'play');
    ui.miniText = el('span', {}, ui.miniT, ui.miniS);
    ui.mini = el('div', { id: 'mini' }, el('i'), el('button', { type: 'button', className: 'open', 'aria-label': 'Open player', on: { click: openPlayer } }, ui.miniImg, ui.miniText), ui.miniPlay, iconButton('next', 'Next song', () => step(1)));
    follow(ui.mini, {
      claim: () => true, begin: (ax, dx, dy) => ax === 'x' || dy < 0,
      move: (dx, dy, a) => { if (a.axis === 'x') ui.miniText.style.cssText = `transform:translateX(${dx}px);opacity:${1 - Math.min(.7, Math.abs(dx) / 260)}`; else dragTo(ui.mini.offsetTop + dy); },
      end: (dx, dy, vx, vy) => { if (root.classList.contains('drag')) setPlayer(-dy > innerHeight * .2 || vy < -.4); else swipe(ui.miniText, dx, vx); },
    });
    ui.art = picture(''); ui.art.id = 'art';
    ui.stage = el('div', { id: 'stage' }, ui.art);
    follow(ui.stage, touches); follow(shield, touches);
    // A mouse, or a phone that only reports the finished tap.
    let touched = 0;
    for (const n of [ui.stage, shield]) {
      n.addEventListener('touchstart', () => { touched = Date.now(); }, { passive: true });
      n.addEventListener('click', (e) => { if (Date.now() - touched > 1000 && !pressed(e.clientX, e.clientY)) tap(); });
    }
    ui.now = el('span'); ui.all = el('span'); ui.title = el('h1');
    ui.seek = seekBar();
    ui.sub = el('button', { type: 'button', className: 'by', on: { click: () => { if (ui.artist) show({ name: 'page', ep: ui.artist }); } } });
    ui.play = iconButton('play', 'Play', toggle, 'big', 32);
    ui.repeat = iconButton('repeat', 'Repeat', () => { press('.repeat'); setTimeout(tick, 150); }, 'side');
    ui.like = iconButton('heart', 'Like', () => { if (!loggedIn()) { toast('Sign in to like songs'); return; } const n = likeBox(), b = n && n.querySelector('#button-shape-like button, .like button'); if (b) b.click(); setTimeout(tick, 300); });
    ui.dots = iconButton('dots', 'More', () => { const c = current(); if (!c) return; const q = queue().find((x) => x.id === c.id) || {}; openMenu({ ...c, menu: q.menu, img: c.img, artists: c.artists || artistsIn(q.byline) }); }, 'over');
    ui.sleep = el('button', { type: 'button', className: 'pill', on: { click: pickSleep } });
    ui.video = el('button', { type: 'button', className: 'pill', on: { click: videoButton } });
    ui.full = el('button', { type: 'button', className: 'pill', on: { click: fullScreen } }, icon('full', 18), 'Full screen');
    ui.queue = el('div');
    ui.player = el('section', { id: 'player', 'aria-label': 'Player' }, el('div', { id: 'bar' }, iconButton('down', 'Close player', () => closePlayer(), 'over'), ui.dots), ui.stage,
      el('div', { className: 'pad' },
        el('div', { className: 'names' }, el('div', {}, ui.title, ui.sub), ui.like),
        ui.seek, el('div', { className: 'times' }, ui.now, ui.all),
        el('div', { className: 'ctl' }, iconButton('shuffle', 'Shuffle the queue', () => { press('.shuffle'); toast('Queue shuffled'); setTimeout(tick, 300); }, 'side'), iconButton('prev', 'Previous song', () => step(-1), '', 30), ui.play, iconButton('next', 'Next song', () => step(1), '', 30), ui.repeat),
        el('div', { className: 'acts' }, ui.video, ui.full, ui.sleep)),
      ui.queue);
    follow(ui.player, {
      claim: (dx, dy) => ui.player.scrollTop <= 0 && dy > 0 && dy > Math.abs(dx), begin: (ax, dx, dy) => ax === 'y' && dy > 0 && ui.player.scrollTop <= 0,
      move: (dx, dy) => dragTo(dy), end: (dx, dy, vx, vy) => release(dy, vy),
    });
    return [ui.mini, ui.player];
  }
  let queueKey = '', sleepText = null;
  function tick() {
    if (!ui.stage || document.hidden) return;
    const c = current();
    root.classList.toggle('has-song', !!c);
    if (!c) return;
    root.classList.toggle('waiting', !!c.waiting);
    if (ui.id !== c.id) { ui.id = c.id; mark(); }
    if (ui.src !== c.img) { ui.src = c.img; ui.miniImg.src = c.img || BLANK; ui.art.src = (c.img || BLANK).replace(/=w\d+-h\d+/, '=w1080-h1080'); }
    put(ui.miniT, c.title); put(ui.miniS, c.sub); put(ui.title, c.title); put(ui.sub, c.sub);
    ui.artist = c.artist;
    const s = call('getPlayerState'), on = s === 1 || s === 3 || !!pending, busy = s === 3 || !!pending;
    putIcon(ui.miniPlay, on ? 'pause' : 'play', on ? 'Pause' : 'Play', 22); putIcon(ui.play, on ? 'pause' : 'play', on ? 'Pause' : 'Play', 32);
    ui.miniPlay.classList.toggle('busy', busy); ui.play.classList.toggle('busy', busy);
    const held = !!resuming && !resuming.placed && !pending && resuming.t > 0, t = c.waiting ? c.t : held ? resuming.t : pending ? 0 : call('getCurrentTime') || 0, d = c.waiting ? c.d : held ? call('getDuration') || resuming.d : pending ? 0 : call('getDuration') || 0, p = d ? Math.min(1, t / d) : 0;
    ui.mini.style.setProperty('--p', p);
    if (!moving) placeVideo();
    const left = sleepLeft();
    if (left !== sleepText) { sleepText = left; ui.sleep.replaceChildren(icon('moon', 18), left || 'Sleep'); ui.sleep.setAttribute('aria-pressed', String(!!left)); ui.sleep.setAttribute('aria-label', 'Sleep timer' + (left ? ', ' + left : '')); }
    if (ui.sleepValue) put(ui.sleepValue, left || 'Off');
    if (!root.classList.contains('open-player')) return;
    if (!ui.seeking) { ui.seek.style.setProperty('--p', p); put(ui.now, time(t)); }
    put(ui.all, time(d)); ui.seek.setAttribute('aria-valuemax', Math.round(d)); ui.seek.setAttribute('aria-valuenow', Math.round(t)); ui.seek.setAttribute('aria-valuetext', time(t));
    const like = likeBox(), liked = !!like && like.getAttribute('like-status') === 'LIKE';
    ui.like.classList.toggle('on', liked); ui.like.setAttribute('aria-pressed', String(liked));
    const mode = ($('ytmusic-player-bar[repeat-mode]') || document.body).getAttribute('repeat-mode') || 'NONE';
    ui.repeat.classList.toggle('on', mode !== 'NONE'); ui.repeat.classList.toggle('one', mode === 'ONE'); ui.repeat.setAttribute('aria-label', { ALL: 'Repeat all', ONE: 'Repeat this song' }[mode] || 'Repeat off');
    if (ui.sorting) return;
    const up = c.waiting ? { list: c.list, own: c.own, still: true } : upcoming(), key = (up.still ? 'still' : '') + up.own + '|' + up.list.map((x) => inner(x).videoId).join();
    if (key !== queueKey) { queueKey = key; drawQueue(up); }
  }
  function drawQueue({ list, own, still }) {
    const rows = [], out = [];
    list.slice(0, 80).forEach((x, i) => {
      const d = inner(x), it = { title: text(d.title), sub: text(d.shortBylineText || d.longBylineText), img: d.thumbnail, id: d.videoId, menu: menuOf(d), artists: artistsIn(d.longBylineText) };
      const play = () => {
        if (still) { resume(i); ui.player.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        pass = it.artists.map((a) => a.id); byHand = it.id; guarded = '';
        const nodes = queueNodes(), k = upcoming().at + 1 + i, hit = nodes[k] && nodes[k].data.videoId === it.id ? nodes[k] : nodes.find((n) => n.data.videoId === it.id);
        if (!hit) return;
        pending = { id: it.id, was: (call('getVideoData') || {}).video_id, title: it.title, sub: it.sub, img: cover(it.img), at: Date.now() };
        (hit.querySelector('ytmusic-play-button-renderer') || hit).click();
        ui.player.scrollTo({ top: 0, behavior: 'smooth' }); tick();
      };
      const first1 = () => { move(i, 0); toast('Plays next'); };
      const menu = () => openMenu({ ...it, menu: it.menu.filter((m) => !((Object.values(m)[0] || {}).serviceEndpoint || {}).queueAddEndpoint) }, [...(i ? [{ title: 'Play next', icon: 'playnext', run: first1 }] : []), { title: 'Remove from queue', icon: 'trash', run: () => drop(i) }]);
      const go1 = el('button', { type: 'button', className: 'go', on: { click: play } }, picture(it.img, 120), el('span', { className: 'x' }, names(it)));
      if (still) { // last time's queue: tap to go on from there
        if (i === own && own) out.push(el('p', { className: 'qsub' }, 'Autoplay, after your queue'));
        const row = el('div', { className: 'song plain' }, el('div', { className: 'in' }, go1)); rows.push(row); out.push(row); return;
      }
      const grip = iconButton('grip', `Move ${it.title}`, () => {}, 'grip');
      const body = el('div', { className: 'in' }, go1, iconButton('dots', `More for ${it.title}`, menu), grip), row = el('div', { className: 'song' }, body);
      onHold(go1, menu);
      onSwipe(row, body, i ? { icon: 'playnext', label: 'Play next', run: first1 } : null, { icon: 'trash', label: 'Remove', bad: true, run: () => drop(i) });
      follow(grip, sorter(rows, i));
      grip.addEventListener('keydown', (e) => { const to = i + ({ ArrowUp: -1, ArrowDown: 1 }[e.key] || 0); if (to !== i && to >= 0 && to < rows.length) { e.preventDefault(); move(i, to); const g = ui.queue.querySelectorAll('.grip')[to]; if (g) g.focus(); } });
      if (i === own && own) out.push(el('p', { className: 'qsub' }, 'Autoplay, after your queue'));
      rows.push(row); out.push(row);
    });
    ui.queue.replaceChildren(...(rows.length ? [el('div', { className: 'qhead' }, el('h2', {}, 'Up next'), !still && el('button', { type: 'button', on: { click: clearQueue } }, 'Clear')), ...out] : [el('div', { className: 'note' }, 'Nothing is queued after this song.')]));
  }
  // Drags a row by its handle. The other rows make room, and the list scrolls near the edges.
  function sorter(rows, i) {
    let tops = [], h = 0, to = i, scroll0 = 0, last = 0, raf = 0;
    const paint = () => {
      const y = last + ui.player.scrollTop - scroll0, mid = tops[i] + y + h / 2;
      to = rows.reduce((n, r, k) => n + (k !== i && tops[k] + h / 2 < mid ? 1 : 0), 0);
      rows[i].style.transform = `translateY(${y}px)`;
      rows.forEach((r, k) => { if (k !== i) r.style.transform = k > i && k <= to ? `translateY(${-h}px)` : k < i && k >= to ? `translateY(${h}px)` : ''; });
    };
    const edgeScroll = () => {
      const b = rows[i].getBoundingClientRect(), hi = root.classList.contains('video') ? ui.stage.getBoundingClientRect().bottom : 0;
      const v = b.top < hi + 48 ? -8 : b.bottom > innerHeight - 48 ? 8 : 0;
      if (v) { ui.player.scrollTop += v; paint(); }
      raf = requestAnimationFrame(edgeScroll);
    };
    return {
      own: true, claim: () => true, begin: () => { ui.sorting = true; tops = rows.map((r) => r.offsetTop); h = rows[i].offsetHeight; scroll0 = ui.player.scrollTop; rows.forEach((r, k) => r.classList.add(k === i ? 'lift' : 'shift')); raf = requestAnimationFrame(edgeScroll); return true; },
      move: (dx, dy) => { last = dy; paint(); },
      end: (dx, dy) => { cancelAnimationFrame(raf); ui.sorting = false; queueKey = ''; if ((dx || dy) && to !== i) move(i, to); else changed(); },
    };
  }
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  // ---------- start ----------
  function boot() {
    const font = el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..100,400..800&display=swap' });
    for (const [name, label] of TABS) {
      const b = el('button', { type: 'button', on: { click: () => openTab(name) } }, icon(name, 24), label);
      b.dataset.name = name;
      nav.append(b);
    }
    const style = el('style'), under = el('style');
    style.textContent = CSS; under.textContent = UNDER;
    root.append(view, edge, backButton, nav, ...buildPlayer());
    shadow.append(style, root, shield, layer, back);
    (document.head || document.documentElement).append(font, under);
    addEventListener('resize', () => { nudge = 0; videoAt = videoAt && 'x'; placeVideo(); setTimeout(placeVideo, 300); });
    // Keep taps and typing away from the page underneath.
    ['click', 'keydown', 'keyup', 'keypress', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup'].forEach((n) => host.addEventListener(n, (e) => e.stopPropagation(), { passive: true }));
    document.documentElement.append(host);
    go();
    setInterval(() => { tick(); sleepCheck(); keep(); }, 500);
    document.addEventListener('timeupdate', () => { sleepCheck(); keep(); }, true); // still fires while playing in the background
    document.addEventListener('visibilitychange', () => { tick(); if (document.hidden) keep(true); });
    addEventListener('pagehide', () => keep(true));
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
