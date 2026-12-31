// ==UserScript==
// @name         My YouTube
// @namespace    my-youtube
// @version      0.3.0
// @description  An app-like interface on top of the YouTube website, without the distractions
// @match        https://m.youtube.com/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==

// Draws its own screens. Login, data and playback stay with the YouTube page underneath.
function myYouTube() {
  'use strict';
  const VERSION = '0.3.0', html = document.documentElement;
  if (html.hasAttribute('data-my-youtube')) return; // already running
  html.setAttribute('data-my-youtube', VERSION);

  // ---------- small helpers ----------
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f);
      else if (k in n && k !== 'style') n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids.flat(9).filter((k) => k !== null && k !== undefined && k !== false && k !== ''));
    return n;
  }
  const SVG = 'http://www.w3.org/2000/svg';
  const ICONS = {
    home: 'M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4Z', subs: 'M7 4h10M5 7.5h14M4 11h16v9H4ZM10.5 13.2v4.6l4-2.3Z', history: 'M12 7.5V12l3 2M4.2 12a7.8 7.8 0 1 0 2.6-5.8L4.4 8.4M4.4 4.6v3.8h3.8',
    you: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6.4 18.2c1.2-2 3.3-2.7 5.6-2.7s4.4.7 5.6 2.7', search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21',
    settings: 'M10.3 3.5h3.4l.5 2.4 1.7 1 2.4-.8 1.7 3-1.9 1.6v2.6l1.9 1.6-1.7 3-2.4-.8-1.7 1-.5 2.4h-3.4l-.5-2.4-1.7-1-2.4.8-1.7-3 1.9-1.6v-2.600L4 9.1l1.7-3 2.4.8 1.7-1ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', back: 'M14.5 5 8 12l6.5 7', down: 'M5 9l7 7 7-7', text: 'M4 6h16M4 10.5h10M4 15h16M4 19.5h7', group: 'M4 7V5h6l2 2.5h8V19H4ZM12 10.5v5M9.5 13h5', edit: 'M5 19l1-4L16.5 4.5l3 3L9 18Z', right: 'M9.5 5 16 12l-6.5 7', close: 'M6 6l12 12M18 6 6 18', check: 'M5 12.5l4.5 4.5L19 7.5',
    play: 'M8 5v14l11-7Z', pause: 'M7.2 5.5h2.6v13H7.2ZM14.2 5.5h2.6v13h-2.6Z', next: 'M6 5.5v13l9.5-6.5ZM18 5.5v13', prev: 'M18 5.5v13L8.5 12ZM6 5.5v13', replay: 'M5 12a7 7 0 1 0 2.3-5.2L5 9M5 4.5V9h4.5',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', small: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5', cc: 'M3.5 5.5h17v13h-17ZM10.5 10.5a2 2 0 1 0 0 3M16.5 10.5a2 2 0 1 0 0 3',
    like: 'M7.5 10.5 11 3.5c1.5 0 2.5 1.2 2.3 2.6L12.8 9.5H18c1.3 0 2.2 1.2 1.9 2.4l-1.5 6.2c-.3 1.1-1.2 1.9-2.4 1.9H7.5M4 10.5h3.5V20H4Z', dislike: 'M16.5 13.5 13 20.5c-1.5 0-2.5-1.2-2.3-2.6l.5-3.4H6c-1.3 0-2.2-1.2-1.9-2.4l1.5-6.2C5.9 4.8 6.8 4 8 4h8.5M20 13.5h-3.5V4H20Z',
    share: 'M13.5 5.5 20.5 12l-7 6.5V15C8.5 15 5.5 16.5 3.5 19c.5-5 3.5-9 10-9.8Z', save: 'M6.5 4h11v16L12 16l-5.5 4Z', saved: 'M6.5 4h11v16L12 16l-5.5 4Z', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 7.5V12l3 2', dots: 'M12 5.5h.01M12 12h.01M12 18.5h.01',
    speed: 'M4.5 17a8.5 8.5 0 1 1 15 0M12 14l4-5', quality: 'M3.5 5.5h17v13h-17ZM7 9.5v5M10.5 9.5v5M7 12h3.5M13.5 9.5v5h1.2c1.4 0 2.3-1 2.3-2.5s-.9-2.5-2.3-2.5Z', moon: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10Z', loop: 'M5 11V8.5h13M15 5.5l3 3-3 3M19 13v2.5H6M9 18.5l-3-3 3-3',
    list: 'M4 6h16M4 11h10M4 16h8M16 13.5v6l4.5-3Z', add: 'M4 6h16M4 11h16M4 16h7M17 13.5v6M14 16.5h6', plus: 'M12 5v14M5 12h14', trash: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13', ban: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM6.5 6.5l11 11', hide: 'M4 4l16 16M9.5 5.5A9.5 9.5 0 0 1 21 12a11 11 0 0 1-2.5 3.3M6 7.5A11 11 0 0 0 3 12a9.5 9.5 0 0 0 11.5 6',
    page: 'M4 5h16v14H4ZM4 9h16', reload: 'M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4', rew: 'M11.5 6 4.5 12l7 6ZM19.5 6l-7 6 7 6Z', fwd: 'M12.5 6l7 6-7 6ZM4.5 6l7 6-7 6Z', arrow: 'M17 7 7 17M7 9v8h8', shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3', pip: 'M3.5 5.5h17v13h-17ZM12 12h6v4h-6Z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.5 20.5a7.5 7.5 0 0 1 15 0', info: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 11v5M12 8h.01', comment: 'M4 5h16v12h-8l-4 3.5V17H4Z',
  };
  function icon(name, size = 24, solid) {
    const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: solid ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': name === 'dots' ? 2.6 : 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
    p.setAttribute('d', ICONS[name]); s.append(p);
    return s;
  }
  const button = (cls, label, run, ...kids) => el('button', { type: 'button', className: cls, ...(label ? { 'aria-label': label } : {}), on: { click: run } }, kids);
  const iconButton = (name, label, run, cls = '', size, solid) => button('ib ' + cls, label, run, icon(name, size, solid));
  const put = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  const putIcon = (b, name, label, size, solid) => { const k = name + !!solid; if (b.dataset.i !== k) { b.dataset.i = k; b.replaceChildren(icon(name, size, solid)); b.setAttribute('aria-label', label); } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const time = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  const seconds = (t) => (/^\d+(:\d+)+$/.test(t || '') ? t.split(':').reduce((a, b) => a * 60 + +b, 0) : 0);
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('my-youtube-' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('my-youtube-' + k, JSON.stringify(v)); } catch (e) { /* storage may be off */ } },
  };
  const DEFAULTS = { feed: true, related: true, comments: true, shorts: false, autoplay: false, endless: false, step: 10, speed: 1, hideSubs: true, hideHome: true, resume: true, upcoming: false, dislikes: true, bars: true, seenAt: 90 };
  const prefs = { ...DEFAULTS, ...store.get('prefs', {}) };
  const setPref = (k, v) => { prefs[k] = v; store.set('prefs', prefs); };

  // ---------- talking to YouTube ----------
  const cfg = (k) => { try { return window.ytcfg.get(k); } catch (e) { return undefined; } };
  const signedIn = () => !!cfg('LOGGED_IN');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const within = (ms, p) => Promise.race([p, wait(ms).then(() => { throw new Error('YouTube did not answer in time.'); })]);
  async function ready() {
    for (let i = 0; i < 300; i++) { if (cfg('INNERTUBE_CONTEXT')) return; await wait(50); }
    throw new Error('YouTube did not finish loading.');
  }
  // The same proof of login that YouTube's own page sends along. It is made here and goes only to YouTube.
  async function loginHeaders() {
    if (!signedIn()) return {};
    const jar = Object.fromEntries(document.cookie.split('; ').map((c) => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]));
    const now = Math.floor(Date.now() / 1000), user = cfg('USER_SESSION_ID'), made = [];
    for (const [scheme, value] of [['SAPISIDHASH', jar.SAPISID || jar['__Secure-3PAPISID']], ['SAPISID1PHASH', jar['__Secure-1PAPISID']], ['SAPISID3PHASH', jar['__Secure-3PAPISID']]]) {
      if (!value) continue;
      const raw = [user, now, value, location.origin].filter(Boolean).join(' ');
      const sum = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(raw));
      made.push(`${scheme} ${now}_${[...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('')}${user ? '_u' : ''}`);
    }
    const h = { 'x-origin': location.origin, 'x-goog-authuser': String(cfg('SESSION_INDEX') || 0), 'x-youtube-bootstrap-logged-in': 'true' };
    if (made.length) h.authorization = made.join(' ');
    if (cfg('DELEGATED_SESSION_ID')) h['x-goog-pageid'] = cfg('DELEGATED_SESSION_ID');
    return h;
  }
  async function api(path, body) {
    await ready();
    const context = JSON.parse(JSON.stringify(cfg('INNERTUBE_CONTEXT')));
    const r = await within(20000, fetch(`/youtubei/v1/${path}?prettyPrint=false`, {
      method: 'POST', credentials: 'same-origin', body: JSON.stringify({ context, ...body }),
      headers: { 'content-type': 'application/json', 'x-youtube-client-name': String(cfg('INNERTUBE_CONTEXT_CLIENT_NAME') || 2), 'x-youtube-client-version': cfg('INNERTUBE_CONTEXT_CLIENT_VERSION') || context.client.clientVersion, ...(context.client.visitorData ? { 'x-goog-visitor-id': context.client.visitorData } : {}), ...(await loginHeaders()) },
    }));
    if (!r.ok) throw new Error(`YouTube refused the request. Details: ${path} ${r.status}`);
    return r.json();
  }
  const loggedOutAnswer = (d) => signedIn() && ((d.responseContext || {}).mainAppWebResponseContext || {}).loggedOut === true;
  // The data that YouTube puts inside a page, read from the page's source.
  async function pageData(path) {
    const t = await (await within(25000, fetch(path, { credentials: 'same-origin' }))).text();
    const at = t.indexOf('ytInitialData = ');
    if (at < 0) throw new Error(`YouTube sent a page without content. Details: ${path}`);
    const from = at + 16, raw = t.slice(from, t.indexOf(';</script>', from));
    if (raw[0] === '{') return JSON.parse(raw);
    return JSON.parse(raw.slice(1, -1).replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|[\s\S])/g, (_, c) => (c.length > 1 ? String.fromCharCode(parseInt(c.slice(1), 16)) : { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' }[c] || c)));
  }
  async function browse(id, params, path) {
    let d = null, err = null;
    try { d = await api('browse', params ? { browseId: id, params } : { browseId: id }); } catch (e) { err = e; }
    if (path && (!d || loggedOutAnswer(d))) { try { d = await pageData(path); } catch (e) { if (!d) throw err || e; } }
    if (!d) throw err;
    return d;
  }

  // ---------- reading YouTube's data ----------
  const text = (t) => (!t ? '' : typeof t === 'string' ? t : t.simpleText || t.content || (t.runs || []).map((r) => r.text).join('') || (t.text ? text(t.text) : '')).trim();
  function find(n, key, out = []) { // every value stored under a key, in order
    if (n && typeof n === 'object') for (const k in n) { if (k === key) out.push(n[k]); else find(n[k], key, out); }
    return out;
  }
  const first = (n, key) => { // like find, but stops at the first
    if (n && typeof n === 'object') for (const k in n) { if (k === key) return n[k]; const v = first(n[k], key); if (v !== undefined) return v; }
    return undefined;
  };
  const https = (u) => (u && u.startsWith('//') ? 'https:' + u : u || '');
  const image = (t, w = 720) => { const l = (t && (t.thumbnails || t.sources)) || []; const s = [...l].filter((x) => x.url).sort((a, b) => (a.width || 0) - (b.width || 0)); return https((s.find((x) => x.width >= w) || s[s.length - 1] || {}).url); };
  const face = (n) => image(first(n, 'avatarViewModel') ? first(n, 'avatarViewModel').image : n, 68);
  const channelIn = (n) => (find(n, 'browseEndpoint').find((b) => /^UC/.test(b.browseId || '')) || {}).browseId || '';
  // YouTube's own "not interested" and "remove" buttons, by the icon they carry
  function feedback(n) {
    const out = {};
    for (const m of [...find(n, 'menuServiceItemRenderer'), ...find(n, 'listItemViewModel')]) {
      const f = first(m, 'feedbackEndpoint'), name = (m.icon || {}).iconType || (((((m.leadingImage || {}).sources || [])[0] || {}).clientResource) || {}).imageName;
      if (f && f.feedbackToken && name && !out[name]) out[name] = f.feedbackToken;
    }
    return { hide: out.HIDE || out.NOT_INTERESTED, block: out.REMOVE, forget: out.DELETE };
  }
  const dot = (l) => l.filter(Boolean).join(' · ');
  function video(r) {
    if (!r.videoId || r.isPlayable === false) return null;
    const over = r.thumbnailOverlays || [], badge = JSON.stringify([over.map((o) => (o.thumbnailOverlayTimeStatusRenderer || {}).style), r.badges || []]);
    const go = r.navigationEndpoint || {}, resume = first(over, 'thumbnailOverlayResumePlaybackRenderer');
    return {
      kind: go.reelWatchEndpoint || /"SHORTS"/.test(badge) ? 'short' : 'video', id: r.videoId, title: text(r.headline || r.title), by: text(r.shortBylineText || r.longBylineText), byId: channelIn([r.shortBylineText, r.longBylineText, r.channelThumbnail]),
      avatar: image(((r.channelThumbnail || {}).channelThumbnailWithLinkRenderer || {}).thumbnail || r.channelThumbnail, 68), views: text(r.shortViewCountText || r.viewCountText), date: text(r.publishedTimeText) || (r.upcomingEventData ? new Date(r.upcomingEventData.startTime * 1000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''),
      len: text(r.lengthText) || text((first(over, 'thumbnailOverlayTimeStatusRenderer') || {}).text), live: /LIVE/.test(badge), soon: !!r.upcomingEventData, pct: (resume || {}).percentDurationWatched || 0, thumb: image(r.thumbnail), acts: feedback(r.menu), start: (go.watchEndpoint || {}).startTimeSeconds || 0,
    };
  }
  function lockup(l) {
    const type = l.contentType || '', m = (l.metadata || {}).lockupMetadataViewModel || {}, img = l.contentImage || {}, tv = first(img, 'thumbnailViewModel') || {};
    const parts = (((m.metadata || {}).contentMetadataViewModel || {}).metadataRows || []).map((r) => (r.metadataParts || []).map((p) => text(p.text) || text(((p.avatarStack || {}).avatarStackViewModel || {}).text)).filter(Boolean)).filter((r) => r.length);
    const badges = find(img, 'thumbnailBadgeViewModel'), label = badges.map((b) => text(b.text)).filter(Boolean)[0] || '', title = text(m.title);
    if (/VIDEO|MOVIE|EPISODE|SHORT/.test(type)) {
      const byId = channelIn([m.image, (m.metadata || {})]), flat = parts.flat(), named = !!byId && flat.length > 1;
      const bar = first(img, 'thumbnailOverlayProgressBarViewModel');
      return { kind: /SHORT/.test(type) ? 'short' : 'video', id: l.contentId, title, by: named ? flat[0] : '', byId, avatar: face(m.image), views: named ? flat[1] : flat[0] || '', date: (named ? flat.slice(2) : flat.slice(1)).join(' · '), len: /\d/.test(label) ? label : '', live: badges.some((b) => /LIVE/.test(b.badgeStyle || '')), pct: (bar || {}).startPercent || 0, thumb: image(tv.image), acts: feedback(m.menuButton), start: (first(l.itemPlayback, 'watchEndpoint') || {}).startTimeSeconds || 0 };
    }
    if (/CHANNEL/.test(type)) return { kind: 'channel', id: l.contentId, title, sub: parts.flat().join(' · '), avatar: image(tv.image, 176) || face(img) };
    if (/^RD/.test(l.contentId || '')) return null; // endless mixes
    if (l.contentId && /PLAYLIST|PODCAST|ALBUM|COURSE/.test(type)) return { kind: 'list', id: l.contentId, title, sub: parts.flat().slice(0, 2).join(' · '), count: label, thumb: image(tv.image) };
    return null;
  }
  const list = (r) => (/^RD/.test(r.playlistId || '') ? null : { kind: 'list', id: r.playlistId, title: text(r.title), sub: text(r.shortBylineText || r.longBylineText || r.ownerText), count: text(r.videoCountText || r.videoCountShortText || r.thumbnailText), thumb: image(r.thumbnail || first(r.thumbnailRenderer, 'thumbnail') || (r.thumbnails || [])[0]) });
  const channel = (r) => ({ kind: 'channel', id: r.channelId, title: text(r.displayName || r.title), sub: dot([text(r.subscriberCountText), text(r.videoCountText)]), avatar: image(r.thumbnail, 176), subscribed: ((r.subscribeButton || {}).subscribeButtonRenderer || {}).subscribed });
  const shortOne = (s) => { const w = first(s, 'reelWatchEndpoint') || {}, o = s.overlayMetadata || {}; return w.videoId ? { kind: 'short', id: w.videoId, title: text(o.primaryText), views: text(o.secondaryText) || text((((o.secondRow || {}).metadataParts || [])[0] || {}).text), thumb: image((first(s.thumbnailViewModel, 'image') || first(s, 'thumbnail')), 300) } : null; };
  const PARSE = {
    videoWithContextRenderer: video, compactVideoRenderer: video, playlistVideoRenderer: video, gridVideoRenderer: video, videoRenderer: video, playlistPanelVideoRenderer: video, lockupViewModel: lockup, compactPlaylistRenderer: list, gridPlaylistRenderer: list, playlistRenderer: list,
    compactChannelRenderer: channel, channelListItemRenderer: channel, channelRenderer: channel, shortsLockupViewModel: shortOne, reelItemRenderer: (r) => { const v = video({ ...r, title: r.headline }); return v && { ...v, kind: 'short' }; },
  };
  const SKIP = /^(menu|adSlotRenderer|promoted.*|statementBannerRenderer|topbar|frameworkUpdates|engagementPanels|playerOverlays|trackingParams|commandMetadata|onTap|menuOnTap|chipBarViewModel|feedFilterChipBarRenderer|channelListSubMenuRenderer)$/;
  // Turns any YouTube answer into one plain list, plus the ticket for the next part.
  function read(data) {
    const out = { list: [], next: null }, seen = new Set(), roots = [];
    if (data.contents) roots.push(data.contents);
    for (const a of [...(data.onResponseReceivedActions || []), ...(data.onResponseReceivedEndpoints || []), ...(data.onResponseReceivedCommands || [])]) { const c = a.appendContinuationItemsAction || a.reloadContinuationItemsCommand; if (c && c.continuationItems) roots.push(c.continuationItems); }
    if (data.continuationContents) roots.push(data.continuationContents);
    const head = (t) => { const title = text(t); if (title) out.list.push({ kind: 'head', title }); };
    (function walk(n) {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      for (const k in n) {
        if (SKIP.test(k)) continue;
        if (k === 'continuationItemRenderer') { const c = first(n[k], 'continuationCommand'); if (c && c.token) out.next = c.token; continue; }
        if (k === 'nextContinuationData') { out.next = n[k].continuation || out.next; continue; }
        if (k === 'itemSectionHeaderRenderer') { head(n[k].title); continue; }
        if (k === 'sectionHeaderViewModel') { head(n[k].headline); continue; }
        if (k === 'shelfRenderer') { head(n[k].title || first(n[k].headerRenderer, 'title') || first(n[k].header, 'title')); walk(n[k].content); continue; }
        if (PARSE[k]) { let it = null; try { it = PARSE[k](n[k]); } catch (e) { /* an unknown shape: leave it out */ } if (it && it.id && !seen.has(it.kind + it.id)) { seen.add(it.kind + it.id); out.list.push(it); } continue; }
        walk(n[k]);
      }
    })(roots);
    if (!prefs.shorts) out.list = out.list.filter((i) => i.kind !== 'short');
    out.list = out.list.filter((it, i, l) => it.kind !== 'head' || (l[i + 1] && l[i + 1].kind !== 'head')); // no headings over nothing
    return out;
  }
  const chips = (d) => [...find(d, 'chipCloudChipRenderer').map((c) => ({ title: text(c.text), on: !!c.isSelected, token: (first(c.navigationEndpoint, 'continuationCommand') || {}).token, browse: first(c.navigationEndpoint, 'browseEndpoint') })), ...find(first(d, 'chipBarViewModel'), 'chipViewModel').map((c) => ({ title: text(c.text), on: !!c.selected, token: (first(c.tapCommand || c, 'continuationCommand') || {}).token }))].filter((c) => c.title);

  // One line of text with links, as used in descriptions and comments.
  function link(ep, label) {
    const u = first(ep, 'urlEndpoint'), w = first(ep, 'watchEndpoint'), b = first(ep, 'browseEndpoint');
    if (u) { let to = u.url; try { to = new URL(u.url).searchParams.get('q') || u.url; } catch (e) { /* keep it */ } if (!/^https?:/.test(to)) return label; const m = to.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{11})/); return m ? button('a', '', () => play({ id: m[1], title: '' }), label) : el('a', { className: 'a', href: to, target: '_blank', rel: 'noopener noreferrer' }, label); }
    if (w) return button('a', '', () => { if (cur && w.videoId === cur.id) { seek(w.startTimeSeconds || 0); } else play({ id: w.videoId, title: '', start: w.startTimeSeconds || 0 }); }, label);
    if (b && /^UC/.test(b.browseId || '')) return button('a', '', () => openChannel(b.browseId), label);
    const tag = /^#\S+$/.test(label) ? label : '';
    return tag ? button('a', '', () => search(tag), label) : label;
  }
  function rich(t) {
    if (!t) return [];
    if (t.runs) return t.runs.map((r) => (r.emoji ? (r.emoji.isCustomEmoji ? '' : r.emoji.emojiId || r.text) : r.navigationEndpoint ? link(r.navigationEndpoint, r.text) : r.text));
    const s = t.content || '', out = []; let at = 0;
    for (const c of [...(t.commandRuns || [])].sort((a, b) => a.startIndex - b.startIndex)) { if (c.startIndex < at) continue; out.push(s.slice(at, c.startIndex), link(c.onTap, s.slice(c.startIndex, c.startIndex + c.length))); at = c.startIndex + c.length; }
    out.push(s.slice(at));
    return out;
  }

  // Everything about one video, from the answer that also fills YouTube's own watch page.
  function readWatch(d) {
    const w = {}, m = first(d.contents, 'videoMetadataViewModel') || {}, sub = first(m, 'videoSubtitleViewModel') || {}, ch = first(d.contents, 'channelBarHeaderViewModel') || {}, owner = first(d.contents, 'slimOwnerRenderer') || {};
    const updates = (((d.frameworkUpdates || {}).entityBatchUpdate || {}).mutations || []).map((x) => x.payload || {});
    w.title = text(m.title) || text((first(d.contents, 'slimVideoInformationRenderer') || {}).title);
    w.views = text(sub.viewCount); w.date = text(sub.date);
    const like = text(((first(sub, 'likeCountIfIndifferent') || {}).likeCount)); const n = like.match(/^[\d.,]+(?:[\s\u00a0]?(?:[KMB]|Mln|Mrd|Mld|Mio|mil|mila|k|m)(?![a-z]))?/); w.likes = n ? n[0] : '';
    w.by = text(ch.title) || text(owner.title); w.subs = text(ch.subtitle) || text(owner.subtitle); w.byId = channelIn([ch, owner.navigationEndpoint]); w.avatar = face(ch.avatar) || image(owner.thumbnail, 68);
    const s = updates.map((u) => u.subscriptionStateEntity).find(Boolean) || first(d.contents, 'subscribeState') || {}, r = first(d.contents, 'subscribeButtonRenderer') || {};
    w.subscribed = !!(s.subscribed || r.subscribed);
    w.liked = (updates.map((u) => u.likeStatusEntity).find(Boolean) || first(d.contents, 'likeStatusEntity') || {}).likeStatus || 'INDIFFERENT';
    const panels = (d.engagementPanels || []).map((p) => p.engagementPanelSectionListRenderer || {}), named = (re) => panels.filter((p) => re.test([p.panelIdentifier, p.targetId].join()));
    const c = named(/comments-section/)[0];
    if (c) { w.commentCount = text((first(c.header, 'contextualInfo'))); w.commentToken = (first(c.content, 'continuationCommand') || {}).token; }
    const inPage = find(d.contents, 'itemSectionRenderer').find((x) => /comment/.test(x.sectionIdentifier || ''));
    if (!w.commentToken && inPage) w.commentToken = (first(inPage, 'continuationCommand') || {}).token;
    const text1 = first(d.engagementPanels, 'expandableVideoDescriptionBodyRenderer') || {};
    w.about = text1.attributedDescriptionBodyText || text1.descriptionBodyText || (first(d.contents, 'slimVideoDescriptionRenderer') || {}).description || null;
    const marks = named(/macro-markers/).map((p) => find(p, 'macroMarkersListItemRenderer')).find((l) => l.length) || [];
    w.chapters = marks.map((x) => ({ title: text(x.title), at: (first(x.onTap, 'watchEndpoint') || {}).startTimeSeconds || 0, thumb: image(x.thumbnail, 300) })).filter((x, i, l) => !i || x.at > l[i - 1].at);
    if (w.chapters.length < 2) w.chapters = [];
    const rel = find(d.contents, 'itemSectionRenderer').filter((x) => !/comment/.test(x.sectionIdentifier || ''));
    const got = read({ contents: rel }); w.related = got.list.filter((i) => i.kind !== 'head' && i.id); w.relatedNext = got.next;
    return w;
  }
  function readComments(d) {
    const out = { list: [], next: null }, byKey = {};
    for (const x of ((d.frameworkUpdates || {}).entityBatchUpdate || {}).mutations || []) if ((x.payload || {}).commentEntityPayload) byKey[x.entityKey] = x.payload.commentEntityPayload;
    const one = (n) => {
      const r = first(n, 'commentRenderer');
      if (r) return { by: text(r.authorText), byId: channelIn(r.authorEndpoint), avatar: image(r.authorThumbnail, 48), date: text(r.publishedTimeText), body: r.contentText, likes: text(r.voteCount), replies: r.replyCount || 0, pinned: !!r.pinnedCommentBadge, owner: !!r.authorIsChannelOwner };
      const v = first(n, 'commentViewModel'), k = v && (v.commentKey || (v.commentViewModel || {}).commentKey), p = k && byKey[k];
      if (!p) return null;
      const a = p.author || {}, q = p.properties || {}, t = p.toolbar || {};
      return { by: a.displayName, byId: a.channelId, avatar: https(a.avatarThumbnailUrl), date: q.publishedTime, body: q.content, likes: t.likeCountNotliked || '', replies: parseInt(t.replyCount, 10) || 0, pinned: !!(v.pinnedText || (v.commentViewModel || {}).pinnedText), owner: !!a.isCreator };
    };
    const items = [...(d.onResponseReceivedEndpoints || []), ...(d.onResponseReceivedActions || [])].map((a) => (a.appendContinuationItemsAction || a.reloadContinuationItemsCommand || {}).continuationItems || []).flat();
    for (const it of items.length ? items : find(d.continuationContents, 'contents').flat()) {
      if (it.continuationItemRenderer) { out.next = (first(it, 'continuationCommand') || {}).token || out.next; continue; }
      const th = it.commentThreadRenderer, c = one(th ? { a: th.comment || th.commentViewModel } : it);
      if (!c) continue;
      if (th && th.replies) { c.more = (first(th.replies, 'continuationCommand') || {}).token; c.replies = c.replies || 1; }
      out.list.push(c);
    }
    return out;
  }

  // ---------- what you have watched: YouTube's history, plus your own marks ----------
  // log: id -> [percent, furthest percent, when it played here]; marks: id -> 1 watched, 0 not watched
  const log = store.get('log', {}), marks = store.get('marks', {});
  let recent = store.get('recent', []), saving = 0, synced = 0, syncing = null; // recent: videos played, newest first
  const trim = (o, max) => { const k = Object.keys(o); for (let i = 0; i < k.length - max; i += 1) delete o[k[i]]; return o; };
  const saveNow = () => { clearTimeout(saving); saving = 0; store.set('log', trim(log, 3000)); store.set('marks', trim(marks, 6000)); store.set('recent', recent.slice(0, 40)); };
  const saveSoon = () => { if (!saving) saving = setTimeout(saveNow, 1500); };
  const setLog = (id, p, when) => { const e = log[id]; delete log[id]; log[id] = [Math.round(p), Math.max(Math.round(p), e ? e[1] : 0), when || (e ? e[2] : 0)]; };
  const pctOf = (it) => (log[it.id] ? log[it.id][0] : it.pct || 0);
  const isSeen = (it) => it.kind === 'video' && !it.live && !it.soon && (it.id in marks ? marks[it.id] === 1 : Math.max(log[it.id] ? log[it.id][1] : 0, it.pct || 0) >= prefs.seenAt);
  function setMark(id, on) { delete marks[id]; marks[id] = on ? 1 : 0; saveSoon(); }
  function progress(it, p) { // called while a video plays
    const before = log[it.id] ? log[it.id][0] : 0;
    if (marks[it.id] === 0 && before < prefs.seenAt && p >= prefs.seenAt) delete marks[it.id];
    setLog(it.id, p, Date.now());
    if (!recent[0] || recent[0].id !== it.id) { const { kind, id, title, by, byId, avatar, views, date, len, thumb } = it; recent = [{ kind: kind || 'video', id, title, by, byId, avatar, views, date, len, thumb }, ...recent.filter((x) => x.id !== id)]; }
    if (!recent[0].title && it.title) Object.assign(recent[0], { title: it.title, by: it.by, byId: it.byId });
    saveSoon();
  }
  function learn(list) { // takes over what YouTube's history says, unless this phone knows better
    const now1 = Date.now(), l = list.filter((i) => i.kind === 'video' && !i.live), here = recent.filter((x) => log[x.id] && now1 - log[x.id][2] < 6e5);
    for (const it of l.slice().reverse()) if (it.pct && !(log[it.id] && now1 - log[it.id][2] < 6e5)) setLog(it.id, it.pct);
    recent = [...here, ...l.filter((x) => !here.some((y) => y.id === x.id))].slice(0, 40).map((x) => ({ ...x, acts: undefined })); saveSoon();
  }
  async function sync() {
    try { await ready(); } catch (e) { return undefined; }
    if (!signedIn() || Date.now() - synced < 180000) return undefined;
    if (!syncing) syncing = browse('FEhistory', '', '/feed/history').then((d) => { learn(read(d).list); synced = Date.now(); }).catch(() => { synced = Date.now() - 150000; }).finally(() => { syncing = null; });
    return syncing;
  }
  // YouTube shows 10% for anything you only just opened, so its own 10% does not count as started.
  const unfinished = () => recent.filter((it) => { const p = pctOf(it), here = log[it.id] && log[it.id][2]; return it.title && marks[it.id] !== 1 && (here ? p >= 3 : p > 10) && p < 92; }).slice(0, 12);

  // How old a video is, from words like "5 hours ago" in the language of the page. In milliseconds, or null.
  let agoWords = null;
  function age(t) {
    const strip = (x) => x.toLowerCase().replace(/[\d\s\u00a0\u202f.]+/g, ' ').trim();
    if (!agoWords) {
      agoWords = [];
      for (const lang of new Set([cfg('HL') || 'en', 'en'])) for (const style of ['long', 'short', 'narrow']) {
        let f; try { f = new Intl.RelativeTimeFormat(lang, { style }); } catch (e) { continue; }
        for (const [unit, ms] of [['second', 1e3], ['minute', 6e4], ['hour', 36e5], ['day', 864e5], ['week', 6048e5], ['month', 2592e6], ['year', 31536e6]]) for (const n of [1, 2, 5]) { const w = strip(f.format(-n, unit)); if (w.length > 1) agoWords.push([w, ms]); }
      }
      agoWords.sort((a, b) => b[0].length - a[0].length);
    }
    const n = (t || '').match(/\d+/), s = strip(t || ''), hit = n && agoWords.find(([w]) => (' ' + s + ' ').includes(' ' + w + ' ') || s === w);
    return hit ? n[0] * hit[1] : null;
  }
  function dayOf(it) {
    if (it.soon) return 'Upcoming';
    if (it.live) return 'Today';
    const a = age(it.date); if (a === null) return '';
    const start = new Date(); start.setHours(0, 0, 0, 0);
    if (a < 864e5) return Date.now() - a >= start.getTime() ? 'Today' : 'Yesterday';
    return a < 1728e5 ? 'Yesterday' : a < 6048e5 ? 'This week' : 'Older';
  }

  // ---------- likes and dislikes, from returnyoutubedislike.com ----------
  const votes = store.get('votes', {}), waiting = new Map(), sentAt = []; // votes: id -> [likes, dislikes, when]
  let running = 0, holdUntil = 0, pumpTimer = 0;
  // Asks for one video. rush: you are watching it, so it goes first and has to be fresh.
  function rating(id, rush) {
    const v = votes[id];
    if (v && Date.now() - v[2] < (rush ? 6e5 : 432e5)) return Promise.resolve(v[0] < 0 ? null : v);
    let w = waiting.get(id);
    if (!w) { w = { id }; w.p = new Promise((r) => { w.done = r; }); waiting.set(id, w); }
    if (rush) w.rush = true;
    pump(); return w.p;
  }
  const unask = (id) => { const w = waiting.get(id); if (w && !w.on && !w.rush) { waiting.delete(id); w.done(null); } };
  function pump() { // stays under the service's limit of 100 questions a minute
    const t = Date.now(), all = [...waiting.values()].filter((x) => !x.on), w = all.find((x) => x.rush) || all[0];
    while (sentAt.length && t - sentAt[0] > 60000) sentAt.shift();
    if (!w || running >= 4) return;
    if (t < holdUntil || sentAt.length >= 80) { if (!pumpTimer) pumpTimer = setTimeout(() => { pumpTimer = 0; pump(); }, 2000); return; }
    w.on = true; running += 1; sentAt.push(t);
    within(10000, fetch(`https://returnyoutubedislikeapi.com/votes?videoId=${w.id}`, { credentials: 'omit', referrerPolicy: 'no-referrer' })).then((r) => {
      if (r.status === 429) { holdUntil = Date.now() + 60000; throw new Error('busy'); }
      return r.ok ? r.json() : { likes: -1 };
    }).then((d) => { delete votes[w.id]; votes[w.id] = [d.likes >= 0 ? d.likes : -1, d.dislikes || 0, Date.now()]; store.set('votes', trim(votes, 1200)); return d.likes >= 0 ? votes[w.id] : null; }).catch(() => null).then((v) => { running -= 1; waiting.delete(w.id); w.done(v); pump(); });
    pump();
  }
  const short1 = (n) => { try { return new Intl.NumberFormat(cfg('HL') || 'en', { notation: 'compact', maximumFractionDigits: n < 1e5 || (n >= 1e6 && n < 1e8) ? 1 : 0 }).format(n); } catch (e) { return String(n); } };
  const share1 = (v) => (v && v[0] + v[1] > 0 ? v[0] / (v[0] + v[1]) * 100 : null);
  const percent = (x) => (x >= 100 ? '100%' : `${(Math.floor(x * 10) / 10).toFixed(1)}%`);
  const bar1 = (v) => { const x = share1(v); return x === null ? null : el('span', { className: 'rate', title: percent(x) }, el('i', { style: `width:${x}%` })); };
  const eyes = new IntersectionObserver((l) => { for (const e of l) {
    const n = e.target; clearTimeout(n.ask);
    if (!e.isIntersecting) { unask(n.vid); continue; }
    n.ask = setTimeout(() => rating(n.vid).then((v) => { const b = v && !n.querySelector('.rate') && bar1(v); if (v) eyes.unobserve(n); if (b) { n.append(b); n.classList.add('rated'); } }), votes[n.vid] ? 0 : 250);
  } }, { rootMargin: '120px 0px' });
  const rateIt = (n, it) => { if (prefs.bars && it.kind === 'video' && !it.live && !it.soon) { n.vid = it.id; eyes.observe(n); } return n; };

  // ---------- your own groups of channels ----------
  let groups = store.get('groups', []); // { id, name, ch: [channel ids] }
  const saveGroups = () => { store.set('groups', groups); stacks.subs[0].redo = true; if (stacks.subs[0].scr) bar(stacks.subs[0]); };
  let mine1 = null; // your subscriptions, kept for a while
  async function myChannels() {
    if (mine1 && Date.now() - mine1.at < 6e5) return mine1.list;
    let r = read(await browse('FEchannels', '', '/feed/channels')); const list1 = r.list.filter((i) => i.kind === 'channel');
    for (let i = 0; r.next && i < 40; i += 1) { const token = r.next; r = read(await api('browse', { continuation: token })); list1.push(...r.list.filter((x) => x.kind === 'channel' && !list1.some((y) => y.id === x.id))); if (r.next === token) break; }
    mine1 = { at: Date.now(), list: list1 }; return list1;
  }

  // ---------- transcripts ----------
  // The player fetches its subtitles with its own ticket, so this notes the address it used and reads the same file.
  const heard = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (/\/api\/timedtext/.test(e.name)) { heard.push(new URL(e.name)); if (heard.length > 40) heard.shift(); } }).observe({ type: 'resource', buffered: true }); } catch (e) { /* then there is no transcript */ }
  const tracks = () => ((((call('getPlayerResponse') || {}).captions || {}).playerCaptionsTracklistRenderer || {}).captionTracks || []).map((t) => ({ lang: t.languageCode, kind: t.kind || '', name: text(t.name) || t.languageCode, vss: t.vssId }));
  async function transcript(t) {
    const id = cur.id, hit = () => heard.slice().reverse().find((u) => { const q = u.searchParams; return q.get('v') === id && q.get('lang') === t.lang && (q.get('kind') || '') === t.kind && !q.get('tlang'); });
    let u = hit();
    if (!u) {
      const was = call('getOption', 'captions', 'track') || {};
      call('loadModule', 'captions');
      for (let i = 0; i < 25 && !(call('getOption', 'captions', 'tracklist') || []).length; i += 1) await wait(100);
      const full = (call('getOption', 'captions', 'tracklist') || []).find((x) => x.languageCode === t.lang && (x.kind || '') === t.kind) || { languageCode: t.lang, kind: t.kind };
      call('setOption', 'captions', 'track', full);
      for (let i = 0; i < 60 && !(u = hit()) && cur && cur.id === id; i += 1) await wait(100);
      call('setOption', 'captions', 'track', was.languageCode ? was : {});
    }
    if (!u) throw new Error('YouTube did not hand over the text.');
    u = new URL(u); u.searchParams.set('fmt', 'json3');
    const d = JSON.parse(await (await within(15000, fetch(u, { credentials: 'same-origin' }))).text()), out = [];
    for (const e of d.events || []) {
      const s = (e.segs || []).map((x) => x.utf8).join('').replace(/\s+/g, ' ').trim(); if (!s) continue;
      const l = out[out.length - 1], at = e.tStartMs / 1000;
      if (l && l.text.length + s.length < 110 && at - l.at < 9 && !(/[.?!]$/.test(l.text) && l.text.length > 40)) l.text += ' ' + s; else out.push({ at, text: s });
    }
    return out;
  }

  // ---------- look ----------
  const CSS = `
:host { all: initial; --bg: #0f0f0f; --fg: #f1f1f1; --dim: #aaa; --chip: #272727; --press: #3a3a3a; --line: #2b2b2b; --red: #f03; --link: #3ea6ff; --top: env(safe-area-inset-top, 0px); --bot: max(0px, calc(env(safe-area-inset-bottom, 0px) - 10px)); --nav: calc(50px + var(--bot)); --ease: cubic-bezier(.2,.85,.25,1); }
* { box-sizing: border-box; margin: 0; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; }
.app { position: fixed; inset: 0; color: var(--fg); font: 14px/20px Roboto, -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; user-select: none; -webkit-user-select: none; overflow: hidden; }
#base { background: var(--bg); } #over { pointer-events: none; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; text-align: left; cursor: pointer; touch-action: manipulation; }
button:focus-visible, a:focus-visible, input:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
svg { display: block; flex: none; } img { display: block; -webkit-user-drag: none; }
.ib { width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; flex: none; border-radius: 22px; } .ib:active { background: rgba(255,255,255,.12); }
[hidden] { display: none !important; }

/* screens */
#view { position: absolute; inset: 0; }
.scr { position: absolute; inset: 0; background: var(--bg); will-change: transform; }
.body { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: none; padding: calc(var(--top) + var(--head, 48px)) 0 calc(var(--nav) + 16px); }
.scr.lift .body, .lift > .scr .body { padding-bottom: calc(var(--nav) + 80px); }
.bar { position: absolute; left: 0; right: 0; top: 0; z-index: 2; background: var(--bg); padding-top: var(--top); transition: transform .22s ease-out; }
.bar.up { transform: translateY(calc(-100% + var(--top))); } .bar::after { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 60px; background: var(--bg); }
.lid { position: absolute; left: 0; right: 0; top: 0; height: var(--top); background: var(--bg); z-index: 3; }
.row1 { height: 48px; display: flex; align-items: center; padding: 0 4px 0 12px; } .row1.sub { padding-left: 0; } .row1 h1 { font-size: 18px; font-weight: 700; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.logo { flex: 1; display: flex; align-items: center; gap: 7px; font-weight: 700; font-size: 19px; letter-spacing: -.6px; } .logo i { width: 28px; height: 20px; border-radius: 6px; background: var(--red); display: flex; align-items: center; justify-content: center; color: #fff; }
.chips { display: flex; gap: 8px; overflow-x: auto; padding: 8px 12px; height: 48px; scrollbar-width: none; overscroll-behavior-x: contain; } .chips::-webkit-scrollbar, .side::-webkit-scrollbar { display: none; }
.chip { height: 32px; padding: 0 12px; border-radius: 8px; background: var(--chip); font-weight: 500; white-space: nowrap; flex: none; display: flex; align-items: center; gap: 6px; } .chip[aria-pressed="true"] { background: var(--fg); color: var(--bg); } .chip:active { background: var(--press); }

.card { display: block; position: relative; padding-bottom: 16px; content-visibility: auto; contain-intrinsic-size: auto 318px; }
.th { display: block; position: relative; width: 100%; background: #1c1c1c; overflow: hidden; } .card > .th { aspect-ratio: 16/9; } .th img { width: 100%; height: 100%; object-fit: cover; }
.len { position: absolute; right: 8px; bottom: 8px; background: rgba(0,0,0,.75); color: #fff; font-size: 12px; line-height: 18px; font-weight: 500; padding: 0 5px; border-radius: 4px; } .len.live { background: var(--red); }
.pct { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(255,255,255,.35); } .pct i { display: block; height: 100%; background: var(--red); }
.rate { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: #cfcfcf; } .rate i { display: block; height: 100%; background: #3095e3; } .rated .pct { bottom: 3px; } .rated .len { bottom: 11px; } .li .rated .len { bottom: 8px; }
.card.seen .th img { opacity: .35; } .card.seen .th::after { content: 'Watched'; position: absolute; left: 8px; top: 8px; background: rgba(0,0,0,.75); font-size: 12px; line-height: 18px; font-weight: 500; padding: 0 6px; border-radius: 4px; } .card.seen .tx { opacity: .6; }
.card.gone { overflow: hidden; transition: height .22s ease-out, opacity .18s; opacity: 0; padding-bottom: 0; content-visibility: visible; } .chk { margin-top: -10px; width: 40px; color: var(--dim); } .chk.on { color: var(--link); } .chk + .dots { margin-left: -6px; }
.tools { display: flex; align-items: center; gap: 6px; padding: 0 4px 0 12px; min-height: 40px; color: var(--dim); font-size: 13px; } .tools span { flex: 1; } .tools button { color: var(--link); font-weight: 500; min-height: 40px; padding: 0 8px; } .tools span button { padding: 0 8px 0 6px; }
.sech { display: flex; align-items: center; width: 100%; min-height: 44px; padding: 4px 12px; font-size: 16px; font-weight: 700; gap: 8px; } .sech svg { color: var(--dim); transition: transform .18s; } .sec.shut .sech svg { transform: rotate(-90deg); } .sec.shut > div { display: none; }
.cont { width: 168px; flex: none; } .cont .th { height: 95px; border-radius: 8px; margin-bottom: 8px; } .cont .tt { font-size: 13px; line-height: 17px; } .cont .mm { margin-top: 2px; -webkit-line-clamp: 1; }
.who > svg { margin-right: 4px; } .who[aria-checked="false"] > svg { visibility: hidden; } .who[aria-checked="true"] > svg { color: var(--link); } .inbox { display: flex; padding: 4px 4px 8px 12px; }
.tr { display: flex; gap: 12px; width: 100%; padding: 8px 16px; font-size: 15px; line-height: 21px; } .tr small { color: var(--link); font-size: 12px; min-width: 40px; font-variant-numeric: tabular-nums; } .tr.on { background: #272727; } .tr mark { background: #665200; color: inherit; border-radius: 2px; } .trh { position: sticky; top: -12px; z-index: 1; background: #181818; display: flex; gap: 8px; padding: 8px 8px 8px 16px; margin-top: -12px; }
.inf { display: flex; padding: 12px 0 0 12px; gap: 12px; } .face { width: 36px; height: 36px; border-radius: 50%; overflow: hidden; background: var(--chip); flex: none; } .face img { width: 100%; height: 100%; object-fit: cover; }
.tx { flex: 1; min-width: 0; } .tt { font-size: 15px; line-height: 20px; font-weight: 500; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; } .mm { font-size: 12px; line-height: 17px; color: var(--dim); margin-top: 3px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.dots { margin-top: -10px; color: var(--fg); width: 40px; }
.li { display: flex; align-items: flex-start; padding: 6px 0 6px 12px; gap: 12px; content-visibility: auto; contain-intrinsic-size: auto 102px; } .li .th { width: 160px; height: 90px; border-radius: 8px; flex: none; } .li .tt { font-size: 14px; line-height: 19px; -webkit-line-clamp: 3; } .li .dots { margin-top: -8px; } .li .len { right: 5px; bottom: 5px; }
.li.on .tt { color: var(--link); } .li.small .th { width: 120px; height: 68px; }
.cnt { position: absolute; right: 0; top: 0; bottom: 0; width: 42%; background: rgba(0,0,0,.72); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 12px; text-align: center; }
.who { display: flex; align-items: center; gap: 16px; padding: 8px 12px; width: 100%; min-height: 64px; } .who .face { width: 48px; height: 48px; } .who .tt { -webkit-line-clamp: 1; }
.hd { font-size: 17px; line-height: 24px; font-weight: 700; padding: 16px 12px 8px; }
.side { display: flex; gap: 8px; overflow-x: auto; padding: 4px 12px 16px; scrollbar-width: none; overscroll-behavior-x: contain; } .shorty { width: 140px; flex: none; } .shorty .th { height: 249px; border-radius: 10px; margin-bottom: 8px; }
.faces { display: flex; overflow-x: auto; padding: 8px 4px; scrollbar-width: none; align-items: flex-start; } .faces button { width: 72px; flex: none; text-align: center; font-size: 11px; color: var(--dim); } .faces .face { width: 56px; height: 56px; margin: 0 auto 4px; display: block; } .faces .all { color: var(--link); font-size: 14px; font-weight: 500; align-self: center; }
.note { padding: 56px 32px; text-align: center; color: var(--dim); display: flex; flex-direction: column; align-items: center; gap: 12px; } .note b { color: var(--fg); font-size: 18px; font-weight: 700; } .note small { font-size: 11px; opacity: .8; user-select: text; -webkit-user-select: text; }
.pill { height: 36px; border-radius: 18px; padding: 0 14px; background: var(--chip); font-weight: 500; display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; flex: none; } .pill:active { background: var(--press); } .pill.white { background: var(--fg); color: var(--bg); } .pill.wide { width: calc(100% - 24px); margin: 8px 12px 16px; } .pill.on { color: var(--fg); }
.sk { background: #1f1f1f; animation: sk 1.2s ease-in-out infinite alternate; } @keyframes sk { to { background: #292929; } }
.spin { width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--chip); border-top-color: var(--fg); animation: spin .8s linear infinite; margin: 20px auto; } @keyframes spin { to { transform: rotate(360deg); } }
.pull { position: absolute; top: calc(var(--top) + var(--head, 48px) + 10px); left: 50%; margin: 0 0 0 -14px; opacity: 0; animation: none; } .pull.go { animation: spin .8s linear infinite; }
.set { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 52px; padding: 8px 16px; font-size: 15px; } .set > span { flex: 1; } .set small { display: block; color: var(--dim); font-size: 12px; line-height: 16px; } .set em { font-style: normal; color: var(--dim); }
.sw { width: 44px; height: 24px; border-radius: 12px; background: #555; position: relative; flex: none; transition: background .15s; } .sw::after { content: ''; position: absolute; left: 2px; top: 2px; width: 20px; height: 20px; border-radius: 10px; background: #fff; transition: transform .15s; } [aria-checked="true"] .sw { background: var(--link); } [aria-checked="true"] .sw::after { transform: translateX(20px); }
.hr { height: 1px; background: var(--line); margin: 8px 0; }
.find { flex: 1; height: 36px; border-radius: 18px; background: var(--chip); display: flex; align-items: center; margin-right: 8px; min-width: 0; } .find input { flex: 1; min-width: 0; background: none; border: 0; outline: 0; color: var(--fg); font: 16px/20px Roboto, -apple-system, sans-serif; padding: 0 0 0 14px; user-select: text; -webkit-user-select: text; } .find input::placeholder { color: var(--dim); } .find input::-webkit-search-cancel-button { display: none; } .find .ib { width: 40px; height: 36px; }
.sg { display: flex; align-items: center; min-height: 46px; padding-left: 12px; } .sg > button:first-child { flex: 1; display: flex; gap: 18px; align-items: center; font-size: 16px; min-height: 46px; min-width: 0; }
.ban { width: calc(100% - 24px); margin: 0 12px; border-radius: 12px; aspect-ratio: 6.2/1; object-fit: cover; background: var(--chip); }
.prof { display: flex; gap: 16px; align-items: center; padding: 16px 12px 12px; } .prof .face { width: 72px; height: 72px; } .prof h2 { font-size: 22px; line-height: 28px; font-weight: 700; } .prof p { color: var(--dim); font-size: 12px; line-height: 17px; }
.btns { display: flex; gap: 8px; padding: 0 12px 12px; } .btns .pill { flex: 1; }
.tabs { display: flex; border-bottom: 1px solid var(--line); padding: 0 12px; gap: 24px; } .tabs button { height: 44px; font-weight: 500; color: var(--dim); font-size: 15px; } .tabs [aria-selected="true"] { color: var(--fg); box-shadow: inset 0 -2px var(--fg); }
.edge { position: absolute; left: 0; top: 0; bottom: 0; width: 20px; z-index: 5; touch-action: none; }

#nav { position: absolute; left: 0; right: 0; bottom: 0; height: var(--nav); padding-bottom: var(--bot); display: flex; background: var(--bg); border-top: 1px solid var(--line); z-index: 4; will-change: transform; }
#nav button { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; font-size: 10px; line-height: 13px; }

/* watch page */
#strip { position: absolute; left: 0; right: 0; bottom: var(--nav); height: 60px; background: #212121; z-index: 3; display: flex; align-items: center; } #strip .tx { padding-left: 12px; align-self: stretch; display: flex; flex-direction: column; justify-content: center; } #strip .tt { font-size: 13px; line-height: 17px; -webkit-line-clamp: 1; } #strip .mm { margin-top: 1px; -webkit-line-clamp: 1; }
#strip .line { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: rgba(255,255,255,.2); } #strip .line i, .seek i { display: block; height: 100%; background: var(--red); transform-origin: 0 0; transform: scaleX(0); }
#watch { position: absolute; inset: 0; z-index: 2; will-change: transform; background: var(--bg); overflow: hidden; } #watch .gap { background: #000; }
#page { position: absolute; left: 0; right: 0; bottom: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: none; padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
.wt { display: block; width: 100%; padding: 12px 12px 0; } .wt h1 { font-size: 18px; line-height: 25px; font-weight: 700; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; } .wt p { font-size: 12px; line-height: 18px; color: var(--dim); margin-top: 4px; } .wt p b { color: var(--fg); font-weight: 500; }
.own { display: flex; align-items: center; padding: 12px; gap: 12px; } .own > button:first-child { flex: 1; display: flex; align-items: center; gap: 12px; min-width: 0; } .own .nm { font-weight: 500; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .own small { color: var(--dim); font-size: 12px; margin-left: 8px; font-weight: 400; }
.acts { display: flex; gap: 8px; overflow-x: auto; padding: 0 12px 12px; scrollbar-width: none; overscroll-behavior-x: contain; } .acts::-webkit-scrollbar, .faces::-webkit-scrollbar { display: none; } .acts .pill { font-size: 13px; flex: 1; } .acts .two button:first-child { flex: 1; justify-content: center; } .two { padding: 0; gap: 0; position: relative; overflow: hidden; } .acts .two { flex: 1 0 auto; } .acts .pill:not(.two) { padding: 0 11px; } .two .rate { height: 2px; } .two button { height: 36px; padding: 0 12px; display: flex; align-items: center; gap: 6px; } .two button + button { border-left: 1px solid #4a4a4a; } .two .on path { fill: currentColor; }
.tease { display: block; width: calc(100% - 24px); margin: 0 12px 16px; background: var(--chip); border-radius: 12px; padding: 10px 12px; } .tease b { font-weight: 700; } .tease em { font-style: normal; color: var(--dim); margin-left: 6px; } .tease p { font-size: 13px; line-height: 18px; margin-top: 4px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
#queue { display: flex; width: calc(100% - 24px); margin: 0 12px 16px; border-radius: 12px; background: #1f2b38; padding: 10px 12px; align-items: center; gap: 12px; } #queue span { flex: 1; min-width: 0; } #queue b, #queue small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; } #queue small { color: var(--dim); }
.panel { position: absolute; left: 0; right: 0; bottom: 0; background: #181818; border-radius: 12px 12px 0 0; z-index: 2; transform: translateY(105%); transition: transform .28s var(--ease); display: flex; flex-direction: column; } .panel.open { transform: none; }
.panel header { flex: none; padding: 18px 4px 6px 16px; display: flex; align-items: center; border-bottom: 1px solid var(--line); position: relative; } .panel header::before { content: ''; position: absolute; top: 7px; left: 50%; width: 36px; height: 4px; margin-left: -18px; border-radius: 2px; background: #555; } .panel header h2 { flex: 1; font-size: 18px; font-weight: 700; } .panel header em { font-style: normal; font-weight: 400; color: var(--dim); font-size: 14px; margin-left: 6px; }
.panel section { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 12px 0 calc(24px + env(safe-area-inset-bottom, 0px)); }
.about { padding: 4px 16px 16px; font-size: 14px; line-height: 21px; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; } .a { color: var(--link); text-decoration: none; display: inline; }
.stats { display: flex; justify-content: space-around; padding: 16px; text-align: center; } .stats b { display: block; font-size: 16px; } .stats span { color: var(--dim); font-size: 12px; } .about2 { font-size: 18px; line-height: 25px; font-weight: 700; padding: 4px 16px 0; }
.cm { display: flex; gap: 12px; padding: 8px 16px; } .cm .face { width: 28px; height: 28px; } .cm.re { padding-left: 56px; } .cm .tx > p { white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; } .cm .long { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; overflow: hidden; } .cm .hw { font-size: 12px; color: var(--dim); } .cm .hw.owner b { background: #555; color: #fff; border-radius: 9px; padding: 1px 7px; } .cm .hw b { font-weight: 500; } .cm .ft { font-size: 12px; color: var(--dim); display: flex; align-items: center; gap: 6px; min-height: 28px; } .cm .rp { color: var(--link); font-weight: 500; min-height: 36px; font-size: 13px; }
.ch { display: flex; gap: 12px; padding: 6px 16px; width: 100%; align-items: center; } .ch img { width: 100px; height: 56px; object-fit: cover; border-radius: 6px; background: var(--chip); } .ch small { color: var(--link); background: #263850; border-radius: 3px; padding: 1px 4px; font-size: 12px; } .ch.on { background: #272727; }

/* on top of the video */
#ctl { position: absolute; left: 0; top: 0; transform-origin: 0 0; pointer-events: auto; touch-action: none; overflow: visible; will-change: transform; color: #fff; }
#ctl .ui { position: absolute; inset: 0; background: rgba(0,0,0,.45); opacity: 0; transition: opacity .16s; pointer-events: none; } #ctl.on .ui { opacity: 1; } #ctl.on.live .ui button, #ctl.on.live .seek { pointer-events: auto; } #ctl .ui .top button, #ctl .ui .low button { filter: drop-shadow(0 0 2px rgba(0,0,0,.6)); }
#ctl .top { position: absolute; left: var(--l, 4px); right: var(--r, 4px); top: var(--t, 2px); display: flex; align-items: center; } #ctl .top p { flex: 1; font-size: 16px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px; } #ctl:not(.wide) .top p { visibility: hidden; }
#ctl .mid { position: absolute; left: 0; right: 0; top: 50%; height: 0; display: flex; justify-content: center; align-items: center; gap: 36px; } #ctl .mid .ib { width: 52px; height: 52px; border-radius: 26px; background: rgba(0,0,0,.3); } #ctl .mid .big { width: 64px; height: 64px; border-radius: 32px; } #ctl .mid [disabled] { opacity: .3; }
#ctl .low { position: absolute; left: calc(var(--l, 4px) + 8px); right: var(--r, 4px); bottom: calc(var(--b, 0px) + 8px); display: flex; align-items: center; font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; } #ctl .low .cap { flex: 1; min-width: 0; padding: 0 8px; } #ctl .low .cap button { max-width: 100%; height: 40px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #ctl .low span i { font-style: normal; opacity: .7; }
.seek { position: absolute; left: var(--l0, 0px); right: var(--r0, 0px); bottom: calc(var(--b, 0px) - 10px); height: 24px; pointer-events: none; touch-action: none; } #ctl.mini .seek, #ctl.wide:not(.on):not(.drag) .seek { display: none; } #ctl.drag .seek { pointer-events: auto; }
.seek .tr { position: absolute; left: 0; right: 0; top: 11px; height: 2px; display: flex; gap: 2px; transition: transform .12s; } .seek .tr span { background: rgba(255,255,255,.3); position: relative; overflow: hidden; height: 100%; } .seek .tr b { position: absolute; inset: 0; background: rgba(255,255,255,.35); transform-origin: 0 0; transform: scaleX(0); } .seek .tr i { position: absolute; inset: 0; } #ctl.on .seek .tr, #ctl.drag .seek .tr { transform: scaleY(1.6); } #ctl.drag .seek .tr { transform: scaleY(2.4); }
.seek .kn { position: absolute; left: 0; top: 5px; width: 14px; height: 14px; margin-left: -7px; border-radius: 7px; background: var(--red); opacity: 0; } #ctl.on .seek .kn, #ctl.drag .seek .kn { opacity: 1; } #ctl.drag .seek .kn { width: 18px; height: 18px; margin: -2px 0 0 -9px; border-radius: 9px; }
#tip { position: absolute; bottom: calc(var(--b, 0px) + 26px); left: 0; display: none; flex-direction: column; align-items: center; gap: 4px; font-size: 13px; font-weight: 500; text-shadow: 0 0 4px #000; white-space: nowrap; } #ctl.drag #tip { display: flex; } #tip div { border-radius: 8px; border: 2px solid #fff; background-color: #000; background-repeat: no-repeat; } #tip small { font-size: 12px; max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
#ctl.drag .top, #ctl.drag .mid, #ctl.drag .low { opacity: 0; } #ctl.drag .ui { opacity: 1; background: rgba(0,0,0,.25); }
#msg { position: absolute; inset: 0; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 16px 32px; background: #000 center/cover no-repeat; font-weight: 500; } #msg span { background: rgba(0,0,0,.7); padding: 4px 10px; border-radius: 6px; } #msg.on { display: flex; } #ctl.mini #msg span { display: none; } #msg button { pointer-events: auto; }
#load { position: absolute; left: 50%; top: 50%; margin: -22px; width: 44px; height: 44px; border-color: rgba(255,255,255,.25); border-top-color: #fff; pointer-events: none; display: none; } #ctl.busy:not(.mini) #load { display: block; } #ctl.busy .mid .big { visibility: hidden; }
#fx { position: absolute; inset: 0; overflow: hidden; pointer-events: none; } #fx .s { position: absolute; top: -25%; bottom: -25%; width: 44%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: rgba(255,255,255,.16); font-weight: 500; font-size: 13px; animation: fx .65s forwards; } #fx .l { left: 0; border-radius: 0 100% 100% 0/0 50% 50% 0; } #fx .r { right: 0; border-radius: 100% 0 0 100%/50% 0 0 50%; }
#fx .f { position: absolute; top: calc(var(--t, 0px) + 10px); left: 50%; transform: translateX(-50%); background: rgba(0,0,0,.65); border-radius: 16px; padding: 6px 12px; font-weight: 500; font-size: 13px; display: flex; gap: 4px; align-items: center; white-space: nowrap; } #fx .f.go { animation: fx 1s forwards; }
@keyframes fx { 0% { opacity: 0; } 15%, 65% { opacity: 1; } 100% { opacity: 0; } }

#sheet { position: absolute; inset: 0; pointer-events: auto; background: rgba(0,0,0,.6); animation: fade .18s; } @keyframes fade { from { opacity: 0; } }
#sheet > div { position: absolute; left: 8px; right: 8px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); max-width: 480px; margin: 0 auto; max-height: 76%; overflow-y: auto; overscroll-behavior: contain; background: #212121; border-radius: 12px; padding: 0 0 8px; animation: rise .24s var(--ease); transition: transform .18s; } @keyframes rise { from { transform: translateY(100%); } }
#sheet .grab { height: 18px; display: flex; align-items: center; justify-content: center; } #sheet .grab::before { content: ''; width: 36px; height: 4px; border-radius: 2px; background: #555; } #sheet h2 { font-size: 16px; font-weight: 700; padding: 4px 16px 10px; } .ln { display: flex; align-items: center; gap: 20px; width: 100%; min-height: 46px; padding: 6px 16px; font-size: 15px; } .ln:active { background: #333; } .ln span { flex: 1; } .ln em { font-style: normal; color: var(--dim); }
#sheet.ask > div { bottom: auto; top: calc(var(--top) + 60px); padding: 16px; animation: fade .15s; } #sheet.ask h2 { padding: 0 0 12px; } #sheet input { width: 100%; height: 44px; border-radius: 8px; border: 1px solid #555; background: #121212; color: var(--fg); font: 16px/20px Roboto, sans-serif; padding: 0 12px; user-select: text; -webkit-user-select: text; } #sheet .btns { padding: 14px 0 0; }
#toast { position: absolute; left: 12px; right: 12px; bottom: calc(var(--nav) + 72px); display: flex; justify-content: center; } #toast > span { background: #f1f1f1; color: #0f0f0f; border-radius: 8px; padding: 12px 16px; font-size: 14px; display: flex; gap: 16px; animation: fade .15s; } #toast button { pointer-events: auto; font-weight: 700; color: #065fd4; margin: -12px -8px; padding: 12px 8px; }
#home0 { position: absolute; right: 12px; bottom: 96px; pointer-events: auto; height: 48px; border-radius: 24px; background: #fff; color: #0f0f0f; font-weight: 700; padding: 0 20px; box-shadow: 0 2px 10px rgba(0,0,0,.5); }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: .01s !important; } .sk { animation: none; } }
`;
  // The page underneath: hidden, except its video, which is moved to where this interface wants it.
  const UNDER = `
html[data-my-youtube-on], html[data-my-youtube-on] body { background: #0f0f0f !important; overflow: hidden !important; }
html[data-my-youtube-on] ytm-app { display: none !important; }
html[data-my-youtube-video] #player-container-id { display: block !important; visibility: visible !important; opacity: 1 !important; position: fixed !important; left: 0 !important; top: 0 !important; right: auto !important; bottom: auto !important; margin: 0 !important; padding: 0 !important; max-width: none !important; max-height: none !important; min-height: 0 !important; border-radius: 0 !important; overflow: hidden !important; transform-origin: 0 0 !important; transition: none !important; z-index: 2147482500 !important; background: #000 !important; will-change: transform; }
html[data-my-youtube-video] #player-container-id > * { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; transform: none !important; }
html[data-my-youtube-video] #player-container-id > #player { display: block !important; visibility: visible !important; opacity: 1 !important; }
html[data-my-youtube-video] #player-container-id > :not(#player) { display: none !important; }
html[data-my-youtube-video] #movie_player, html[data-my-youtube-video] #movie_player .html5-video-container { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
html[data-my-youtube-video] #movie_player video { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; object-fit: contain !important; transform: none !important; }
html[data-my-youtube-video="fill"] #movie_player video { object-fit: cover !important; }
html[data-my-youtube-video]:not([data-my-youtube-ad]) #movie_player > :not(.html5-video-container):not(#ytp-caption-window-container):not(.ytp-caption-window-container):not(.caption-window) { display: none !important; }
html[data-my-youtube-small] #movie_player .caption-window { display: none !important; }`;

  // ---------- building blocks ----------
  const host = el('div', { id: 'my-youtube', style: 'position:fixed;inset:0;z-index:2147482000' }), host2 = el('div', { id: 'my-youtube-over', style: 'position:fixed;inset:0;z-index:2147483000;pointer-events:none' });
  const base = el('div', { id: 'base', className: 'app' }), over = el('div', { id: 'over', className: 'app' }), view = el('main', { id: 'view' }), nav = el('nav', { id: 'nav', 'aria-label': 'Main' });
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const pic = (src) => { const i = el('img', { alt: '', decoding: 'async', draggable: false }); i.loading = 'lazy'; i.addEventListener('error', () => { i.src = BLANK; }, { once: true }); i.src = src || BLANK; return i; };
  const ring = () => el('div', { className: 'spin', role: 'progressbar', 'aria-label': 'Loading' });

  let toastTimer;
  function toast(msg, act, run) {
    const old = over.querySelector('#toast'); if (old) old.remove();
    const t = el('div', { id: 'toast', role: 'status' }, el('span', {}, msg, act && button('', '', () => { t.remove(); run(); }, act)));
    over.append(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), act ? 4500 : 2400);
  }
  // Follows one finger. begin() says whether to take the gesture; the rest is left to normal scrolling.
  function follow(node, h) {
    let a = null; const at = h.map || ((x, y) => [x, y]);
    node.addEventListener('touchstart', (e) => {
      if (h.own) e.stopPropagation();
      if (e.touches.length > 1) { if (a && a.on) h.end(0, 0, 0, 0, a); a = null; if (h.off) h.off(); return; }
      const [x, y] = at(e.touches[0].clientX, e.touches[0].clientY); a = { x, y, px: x, py: y, t0: e.timeStamp, pt: e.timeStamp, vx: 0, vy: 0, dx: 0, dy: 0, axis: '', on: false };
      if (h.down) h.down(x, y);
    }, { passive: true });
    node.addEventListener('touchmove', (e) => {
      if (!a) return;
      const [x, y] = at(e.touches[0].clientX, e.touches[0].clientY), dt = Math.max(1, e.timeStamp - a.pt);
      a.dx = x - a.x; a.dy = y - a.y; a.vx = .6 * a.vx + .4 * (x - a.px) / dt; a.vy = .6 * a.vy + .4 * (y - a.py) / dt; a.px = x; a.py = y; a.pt = e.timeStamp;
      if (!a.axis) {
        if (h.claim && h.claim(a.dx, a.dy, a) && e.cancelable) e.preventDefault();
        if (Math.hypot(a.dx, a.dy) < 10) return;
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
      const gone = e.type === 'touchcancel';
      if (b.on) { if (e.cancelable) e.preventDefault(); h.end(gone ? 0 : b.dx, gone ? 0 : b.dy, gone ? 0 : b.vx, gone ? 0 : b.vy, b); }
      if (h.up) h.up(!gone && (!b.axis || (!!h.slop && Math.hypot(b.dx, b.dy) < h.slop && e.timeStamp - b.t0 < 280)), b.x, b.y, e);
    };
    node.addEventListener('touchend', up); node.addEventListener('touchcancel', up);
  }
  function onHold(node, run) {
    let timer = 0, fired = false, x = 0, y = 0;
    node.addEventListener('touchstart', (e) => { const t = e.touches[0]; x = t.clientX; y = t.clientY; fired = false; clearTimeout(timer); timer = setTimeout(() => { fired = true; run(); }, 480); }, { passive: true });
    node.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (Math.hypot(t.clientX - x, t.clientY - y) > 8) clearTimeout(timer); }, { passive: true });
    node.addEventListener('touchend', (e) => { clearTimeout(timer); if (fired && e.cancelable) e.preventDefault(); });
    node.addEventListener('touchcancel', () => clearTimeout(timer));
    node.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const closeSheet = () => { const s = over.querySelector('#sheet'); if (s) s.remove(); };
  // Lets a panel follow the finger down and away.
  const pullDown = (node, box, scroller, close) => follow(node, {
    claim: (dx, dy) => scroller.scrollTop <= 0 && dy > 0, begin: (ax, dx, dy) => ax === 'y' && dy > 0 && scroller.scrollTop <= 0,
    move: (dx, dy) => { box.style.transition = 'none'; box.style.transform = `translateY(${Math.max(0, dy)}px)`; },
    end: (dx, dy, vx, vy) => { box.style.transition = ''; if (dy > 90 || vy > .5) close(); else box.style.transform = ''; },
  });
  function sheet(title, lines, head) {
    closeSheet();
    const box = el('div', { role: 'dialog', 'aria-label': title }, el('div', { className: 'grab' }), head === undefined ? el('h2', {}, title) : head, lines.filter(Boolean).map((l) => { const b = button('ln', '', () => { closeSheet(); l.run(); }, l.icon ? icon(l.icon) : null, el('span', {}, l.title), l.value ? el('em', {}, l.value) : null, l.on ? icon('check') : null); if (l.on !== undefined) b.setAttribute('aria-checked', String(!!l.on)); return b; }));
    const back = el('div', { id: 'sheet', on: { click: (e) => { if (e.target === back) closeSheet(); } } }, box);
    pullDown(box, box, box, () => { box.style.transform = 'translateY(110%)'; setTimeout(() => back.remove(), 160); });
    over.append(back);
  }
  // Asks for a line of text. It sits at the top, clear of the keyboard.
  function ask(title, hint, yes, run, value = '') {
    closeSheet();
    const input = el('input', { type: 'text', placeholder: hint, 'aria-label': title, maxLength: 150, autocomplete: 'off', enterKeyHint: 'done', value });
    const done = () => { const v = input.value.trim(); if (!v) { input.focus(); return; } input.blur(); closeSheet(); run(v); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
    const back = el('div', { id: 'sheet', className: 'ask', on: { click: (e) => { if (e.target === back) closeSheet(); } } }, el('div', { role: 'dialog', 'aria-label': title }, el('h2', {}, title), input, el('div', { className: 'btns' }, button('pill', '', closeSheet, 'Cancel'), button('pill white', '', done, yes))));
    over.append(back); input.focus();
  }
  function sure(title, yes, run) {
    closeSheet();
    const back = el('div', { id: 'sheet', className: 'ask', on: { click: (e) => { if (e.target === back) closeSheet(); } } }, el('div', { role: 'dialog', 'aria-label': title }, el('h2', {}, title), el('div', { className: 'btns' }, button('pill', '', closeSheet, 'Cancel'), button('pill white', '', () => { closeSheet(); run(); }, yes))));
    over.append(back);
  }

  // ---------- things you can do with a video ----------
  const mustSignIn = () => { if (signedIn()) return false; toast('Sign in first', 'Sign in', signIn); return true; };
  function signIn() { location.href = 'https://accounts.google.com/ServiceLogin?service=youtube&uilel=3&passive=true&continue=' + encodeURIComponent('https://m.youtube.com/signin?action_handle_signin=true&app=m&next=%2F'); }
  const editList = (playlistId, action) => api('browse/edit_playlist', { playlistId, actions: [action] }).then((d) => { if (d.status && d.status !== 'STATUS_SUCCEEDED') throw new Error('YouTube did not accept the change.'); stale(playlistId); });
  const addTo = (playlistId, id) => editList(playlistId, { action: 'ACTION_ADD_VIDEO', addedVideoId: id });
  const takeFrom = (playlistId, id) => editList(playlistId, { action: 'ACTION_REMOVE_VIDEO_BY_VIDEO_ID', removedVideoId: id });
  const attempt = async (job, done, undo) => { try { await job(); if (done) toast(done, undo && 'Undo', undo); return true; } catch (e) { toast('That did not work. Try again.'); return false; } };
  const later = (it) => { if (!mustSignIn()) attempt(() => addTo('WL', it.id), 'Saved to Watch later', () => attempt(() => takeFrom('WL', it.id), 'Removed from Watch later')); };
  async function saveTo(it) {
    if (mustSignIn()) return;
    let options;
    try { options = find(await api('playlist/get_add_to_playlist', { videoIds: [it.id], excludeWatchLater: false }), 'playlistAddToOptionRenderer'); } catch (e) { toast('Could not load your playlists'); return; }
    sheet('Save to playlist', [...options.map((o) => { const on = o.containsSelectedVideos === 'ALL', name = text(o.title); return { title: name, icon: on ? 'saved' : 'save', on, run: () => attempt(() => (on ? takeFrom : addTo)(o.playlistId, it.id), on ? `Removed from ${name}` : `Saved to ${name}`) }; }),
      { title: 'New playlist', icon: 'plus', run: () => newPlaylist(it) }]);
  }
  const newPlaylist = (it) => ask('New playlist', 'Name', 'Create', (title) => attempt(() => api('playlist/create', { title, privacyStatus: 'PRIVATE', videoIds: it ? [it.id] : [] }), `Created ${title}`).then((ok) => { if (ok) stale(); }));
  async function share(id, at) {
    const url = `https://youtu.be/${id}${at ? `?t=${Math.floor(at)}` : ''}`;
    try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast('Link copied'); } } catch (e) { if (e.name !== 'AbortError') toast(url); }
  }
  const useFeedback = (token, done, node) => attempt(() => api('feedback', { feedbackTokens: [token], isFeedbackTokenUnencrypted: false, shouldMerge: false }), done).then((ok) => { if (ok && node) node.remove(); });
  function menu(it, node, from) {
    if (it.kind === 'list') { sheet(it.title, [{ title: 'Share', icon: 'share', run: async () => { try { await navigator.share({ url: `https://www.youtube.com/playlist?list=${it.id}` }); } catch (e) { /* closed */ } } }, from && from.mine && { title: 'Delete playlist', icon: 'trash', run: () => sure(`Delete "${it.title}"?`, 'Delete', () => attempt(() => api('playlist/delete', { playlistId: it.id }), 'Playlist deleted').then((ok) => { if (ok && node) node.remove(); })) }]); return; }
    const a = it.acts || {};
    sheet(it.title || 'Video', [
      { title: 'Play next in queue', icon: 'list', run: () => enqueue(it, true) }, { title: 'Add to end of queue', icon: 'add', run: () => enqueue(it) },
      it.kind !== 'short' && { title: isSeen(it) ? 'Mark as not watched' : 'Mark as watched', icon: 'check', run: () => mark(it, !isSeen(it)) },
      { title: 'Save to Watch later', icon: 'clock', run: () => later(it) }, { title: 'Save to playlist', icon: 'save', run: () => saveTo(it) }, { title: 'Share', icon: 'share', run: () => share(it.id) },
      it.byId && { title: `Go to ${it.by || 'channel'}`, icon: 'user', run: () => openChannel(it.byId, it.by) },
      from && from.editable && { title: 'Remove from this playlist', icon: 'trash', run: () => attempt(() => takeFrom(from.editable, it.id), 'Removed').then((ok) => { if (ok && node) node.remove(); }) },
      a.forget && { title: 'Remove from history', icon: 'trash', run: () => useFeedback(a.forget, 'Removed from history', node) },
      a.hide && { title: 'Not interested', icon: 'hide', run: () => useFeedback(a.hide, 'You will see less like this', node) },
      a.block && { title: 'Don’t recommend this channel', icon: 'ban', run: () => useFeedback(a.block, 'This channel will not be recommended', node) },
    ]);
  }

  // ---------- pieces of a screen ----------
  const avatar = (src) => el('span', { className: 'face' }, src ? pic(src) : null);
  const thumb = (it, w) => [pic(it.kind === 'video' && w < 400 ? `https://i.ytimg.com/vi/${it.id}/mqdefault.jpg` : it.thumb || `https://i.ytimg.com/vi/${it.id}/hqdefault.jpg`), it.live ? el('span', { className: 'len live' }, 'LIVE') : it.len && el('span', { className: 'len' }, it.len), pctOf(it) ? el('span', { className: 'pct' }, el('i', { style: `width:${pctOf(it)}%` })) : null];
  const resumeAt = (it) => { const p = pctOf(it), here = log[it.id] && log[it.id][2]; return p >= 95 ? 0 : it.start && !here ? it.start : p > (here ? 2 : 10) ? Math.floor(seconds(it.len) * p / 100) : 0; };
  const open1 = (it, from) => { if (it.kind === 'list') openList(it); else if (it.kind === 'channel') openChannel(it.id, it.title); else play({ ...it, start: resumeAt(it) }, from && from.queue ? from.queue(it) : null); };
  function card(it, from) {
    const seen = isSeen(it), n = el('div', { className: 'card' + (seen && from && from.feed ? ' seen' : '') }), go = () => open1(it, from); n.it = it; n.from = from;
    n.append(rateIt(button('th', it.title, go, thumb(it, 720)), it), el('div', { className: 'inf' }, it.byId || it.avatar ? button('face', it.by || 'Channel', () => (it.byId ? openChannel(it.byId, it.by) : go()), it.avatar ? pic(it.avatar) : null) : null, button('tx', '', go, el('span', { className: 'tt' }, it.title), el('span', { className: 'mm' }, dot([it.by, it.views, it.date]))), from && from.check && !it.live && !it.soon ? iconButton('check', seen ? 'Mark as not watched' : 'Mark as watched', () => mark(it, !seen), 'chk' + (seen ? ' on' : ''), 22) : null, iconButton('dots', `More for ${it.title}`, () => menu(it, n, from), 'dots', 20)));
    onHold(n.firstChild, () => menu(it, n, from));
    return n;
  }
  function row(it, from, cls = '') {
    if (it.kind === 'channel') return button('who', '', () => openChannel(it.id, it.title), avatar(it.avatar), el('span', { className: 'tx' }, el('span', { className: 'tt' }, it.title), el('span', { className: 'mm' }, it.sub)));
    const n = el('div', { className: 'li ' + cls }), go = () => open1(it, from); if (it.kind !== 'list') n.dataset.id = it.id;
    n.append(rateIt(button('th', it.title, go, it.kind === 'list' ? [pic(it.thumb), el('span', { className: 'cnt' }, icon('list'), it.count)] : thumb(it, 320)), it), button('tx', '', go, el('span', { className: 'tt' }, it.title), el('span', { className: 'mm' }, it.kind === 'list' ? it.sub : [it.by, it.by && el('br'), dot([it.views, it.date])])), from && from.end ? from.end(it, n) : iconButton('dots', `More for ${it.title}`, () => menu(it, n, from), 'dots', 20));
    onHold(n, () => menu(it, n, from));
    return n;
  }
  const shorty = (it) => button('shorty', '', () => play(it), el('span', { className: 'th' }, pic(it.thumb)), el('span', { className: 'tt' }, it.title), el('span', { className: 'mm' }, it.views));
  // Draws a list; big: full-width cards for videos. Shorts, when wanted, sit together in one row.
  function draw(items, big, from) {
    const out = []; let strip = null;
    for (const it of items) {
      if (it.kind === 'short') { if (!strip) { strip = el('div', { className: 'side' }); out.push(el('h2', { className: 'hd' }, 'Shorts'), strip); } strip.append(shorty(it)); continue; }
      strip = null;
      out.push(it.kind === 'head' ? el('h2', { className: 'hd' }, it.title) : big && it.kind === 'video' ? card(it, from) : row(it, from));
    }
    return out;
  }
  const chipRow = (l) => el('div', { className: 'chips' }, l.map((c) => { const b = button('chip', '', c.run, c.title, c.more ? icon('down', 14) : null); b.setAttribute('aria-pressed', String(!!c.on)); return b; }));
  const note = (big, msg, ...kids) => { const [say, details] = String(msg || '').split(' Details: '); return el('div', { className: 'note' }, big && el('b', {}, big), say && el('p', {}, say), details && el('small', {}, `${details}, v${VERSION}`), kids); };
  const waitCards = () => Array.from({ length: 3 }, () => el('div', { className: 'card' }, el('div', { className: 'th sk' }), el('div', { className: 'inf' }, el('span', { className: 'face sk' }), el('span', { className: 'tx' }, el('div', { className: 'sk', style: 'height:14px;width:90%;border-radius:4px' }), el('div', { className: 'sk', style: 'height:12px;width:60%;border-radius:4px;margin-top:8px' })))));
  const waitRows = () => Array.from({ length: 7 }, () => el('div', { className: 'li' }, el('div', { className: 'th sk' }), el('span', { className: 'tx' }, el('div', { className: 'sk', style: 'height:14px;width:85%;border-radius:4px' }), el('div', { className: 'sk', style: 'height:12px;width:50%;border-radius:4px;margin-top:8px' }))));
  const signInNote = (why) => note('Sign in to YouTube', why, button('pill white', '', signIn, 'Sign in'));

  // ---------- screens ----------
  const TABS = [['home', 'Home'], ['subs', 'Subscriptions'], ['history', 'History'], ['you', 'You']];
  const stacks = Object.fromEntries(TABS.map(([n]) => [n, [{ name: n }]]));
  let tab = 'home', shown = null;
  const topOf = () => stacks[tab][stacks[tab].length - 1];
  const push = (s) => { shrink(); stacks[tab].push(s); go('in'); };
  const openChannel = (id, title = '') => push({ name: 'channel', id, title });
  const openList = (it, mine) => push({ name: 'list', id: it.id, title: it.title, mine });
  const search = (query) => push({ name: 'search', query: query || '' });
  const goBack = () => { if (stacks[tab].length > 1) { const old = stacks[tab].pop(); go('out', old); } };
  // Marks lists that changed, so they load again when you come back to them.
  function stale(id) { for (const s of Object.values(stacks).flat()) if (s.name === 'you' || (id && s.id === id)) s.done = 0; if (shown && shown.name === 'you') load(shown, true); }

  const headOf = (title) => el('div', { className: 'row1 sub' }, iconButton('back', 'Back', goBack), el('h1', {}, title), iconButton('search', 'Search', () => search()));
  const mainHead = (title) => el('div', { className: 'row1' }, title ? el('h1', {}, title) : el('div', { className: 'logo', role: 'heading', 'aria-level': 1 }, el('i', {}, icon('play', 13, true)), 'YouTube'), iconButton('search', 'Search', () => search()), title === 'You' ? iconButton('settings', 'Settings', () => push({ name: 'settings' })) : null);

  // Each screen: head(s) gives the bar, body(s, add) fills the page. pages(): what to draw for each further part.
  const SCREENS = {
    home: {
      head: (s) => [mainHead(''), prefs.feed && s.chips && s.chips.length > 1 ? chipRow(s.chips.map((c, i) => ({ title: c.title, on: i === s.pick, run: () => { s.pick = i; bar(s); s.sc.scrollTop = 0; load(s); } }))) : null], wait: waitCards, fresh: 20,
      async body(s) {
        if (!prefs.feed) { if (!signedIn()) return [note('Recommendations are off', 'Search for a video, or sign in to see your subscriptions here.', button('pill white', '', () => search(), 'Search'))]; return subscriptions(s); }
        const c = (s.chips || [])[s.pick || 0];
        const d = s.pick && c && c.token ? await api('browse', { continuation: c.token }) : (await Promise.all([browse('FEwhat_to_watch', '', '/'), within(2500, sync()).catch(() => {})]))[0];
        if (!s.pick) { const l = chips(d).filter((x) => x.on || x.token); if (l.length) { l[0].title = 'All'; s.chips = l; s.pick = 0; bar(s); } }
        const r = read(d); s.next = r.next; s.pages = 0; s.feed = 'home'; s.items = r.list; s.dry = 0;
        if (!r.list.length) return [signedIn() ? note('Nothing here yet', 'Watch a few videos and YouTube will fill this page.') : signInNote('Then your own home feed shows here. Search already works without it.')];
        return feedNodes(s);
      }, more: moreCards,
    },
    subs: { head: (s) => [mainHead('Subscriptions'), signedIn() ? groupChips(s) : null], wait: waitCards, fresh: 10, more: moreCards, async body(s) { if (!signedIn()) return [signInNote('Then new videos from your channels show here.')]; return subscriptions(s, true); } },
    history: {
      head: () => [mainHead('History')], wait: waitRows, fresh: 2,
      async body(s) { if (!signedIn()) return [signInNote('Then the videos you watched show here.')]; const r = read(await browse('FEhistory', '', '/feed/history')); s.next = r.next; learn(r.list); return r.list.length ? draw(r.list) : [note('No history', 'Videos you watch show up here.')]; },
    },
    you: {
      head: () => [mainHead('You')], wait: waitRows, fresh: 10,
      async body() {
        const line = (i, title, run, sub) => button('set', '', run, icon(i), el('span', {}, title, sub && el('small', {}, sub)), icon('right', 18));
        if (!signedIn()) return [signInNote('Then your playlists and Watch later show here.')];
        const mine = read(await browse('FEplaylist_aggregation', '', '/feed/playlists')).list.filter((i) => i.kind === 'list' && !/^(WL|LL)$/.test(i.id));
        return [line('clock', 'Watch later', () => openList({ id: 'WL', title: 'Watch later' }, true)), line('like', 'Liked videos', () => openList({ id: 'LL', title: 'Liked videos' })), line('user', 'Your channels', () => push({ name: 'channels' })), el('div', { className: 'hr' }),
          el('div', { className: 'row1' }, el('h1', {}, 'Playlists'), iconButton('plus', 'New playlist', () => newPlaylist())), mine.length ? mine.map((it) => row(it, { mine: true })) : el('p', { className: 'mm', style: 'padding:0 12px 12px' }, 'No playlists yet.')];
      },
    },
    channels: { head: () => [headOf('Your channels')], wait: waitRows, async body(s) { const r = read(await browse('FEchannels', '', '/feed/channels')); s.next = r.next; return draw(r.list.filter((i) => i.kind === 'channel')); } },
    list: {
      head: (s) => [headOf(s.title)], wait: waitRows,
      async body(s) {
        const d = await browse('VL' + s.id, '', '/playlist?list=' + s.id), r = read(d), h = first(d.header, 'pageHeaderViewModel') || {}, old = first(d.header, 'playlistHeaderRenderer') || {};
        s.next = r.next; s.items = r.list.filter((i) => i.kind === 'video');
        s.title = text((h.title || {}).dynamicTextViewModel) || text(old.title) || s.title;
        s.from = { editable: s.mine || s.id === 'WL' ? s.id : '', queue: (it) => ({ title: s.title, list: s.items.slice(), i: s.items.indexOf(it) }) };
        if (!s.items.length) { const a = text((first(d, 'alertRenderer') || {}).text); return [note('No videos', a || 'This playlist is empty.')]; }
        const start = (mix) => { const l = s.items.slice(); if (mix) for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } play({ ...l[0], start: 0 }, { title: s.title, list: l, i: 0 }); };
        const by = (find(h.metadata, 'avatarStackViewModel').map((x) => text(x.text))[0]) || text(old.ownerText), facts = find(h.metadata, 'metadataParts').flat().map((p) => text(p.text)).filter(Boolean);
        return [el('div', { className: 'prof' }, el('div', { className: 'tx' }, el('h2', {}, s.title), el('p', {}, dot([by, ...facts, ...(facts.length ? [] : [text(old.numVideosText)])])))), el('div', { className: 'btns' }, button('pill white', '', () => start(), icon('play', 20, true), 'Play all'), button('pill', '', () => start(true), icon('shuffle', 20), 'Shuffle')), ...draw(s.items, false, s.from)];
      },
      more: (s, r) => { const l = r.list.filter((i) => i.kind === 'video'); s.items.push(...l); return draw(l, false, s.from); },
    },
    channel: {
      head: (s) => [headOf(s.title)], wait: waitCards,
      async body(s) {
        const d = await browse(s.id), h = first(d.header, 'pageHeaderViewModel') || {}, old = first(d.header, 'c4TabbedHeaderRenderer') || {}, tabs = find(d.contents, 'tabRenderer').map((t) => ({ title: t.title, params: ((t.endpoint || {}).browseEndpoint || {}).params || '' }));
        const kinds = [['Videos', /^EgZ2aWRlb3/], ['Live', /^EgdzdHJlYW1z/], prefs.shorts && ['Shorts', /^EgZzaG9ydH/], ['Playlists', /^EglwbGF5bGlzdH/]].filter(Boolean).map(([title, re]) => ({ title, params: (tabs.find((t) => re.test(t.params)) || {}).params })).filter((t) => t.params);
        s.title = text((h.title || {}).dynamicTextViewModel) || text(old.title) || s.title; bar(s);
        const facts = find(h.metadata, 'metadataParts').flat().map((p) => text(p.text)).filter(Boolean), banner = image(first(h.banner, 'image') || old.banner || old.mobileBanner, 1000), im = face(h.image) || image(old.avatar, 176);
        const upd = (((d.frameworkUpdates || {}).entityBatchUpdate || {}).mutations || []).map((x) => (x.payload || {}).subscriptionStateEntity).find(Boolean) || first(d.header, 'subscribeState') || first(d.header, 'subscribeButtonRenderer') || {};
        const strip = el('div', { className: 'tabs', role: 'tablist' }), into = el('div');
        s.into = into;
        const pick = async (t) => {
          for (const b of strip.children) b.setAttribute('aria-selected', String(b.textContent === t.title));
          const turn = s.turn2 = {}; s.next = null; into.replaceChildren(ring());
          try { fill(await browse(s.id, t.params), turn, t); } catch (e) { if (s.turn2 === turn) into.replaceChildren(note('', e.message, button('pill', '', () => pick(t), 'Try again'))); }
        };
        const fill = (data, turn, t, now) => {
          if (s.turn2 !== turn) return;
          const r = read(data), sort = now || chips(data).filter((c) => c.on || c.token); s.next = r.next;
          const l = r.list.map((i) => ({ ...i, by: '', avatar: '', byId: '' }));
          into.replaceChildren(...[sort.length > 1 ? chipRow(sort.map((c) => ({ title: c.title, on: c.on, run: async () => { if (!c.token || c.on) return; const mine = s.turn2 = {}; into.lastChild.style.opacity = .4; try { fill(await api('browse', { continuation: c.token }), mine, t, sort.map((x) => ({ ...x, on: x === c }))); } catch (e) { toast('Could not sort'); } } }))) : null, el('div', {}, t.title === 'Shorts' ? el('div', { className: 'side', style: 'flex-wrap:wrap' }, l.filter((i) => i.kind === 'short').map(shorty)) : draw(l), l.length ? null : note('', 'Nothing here.'))].filter(Boolean));
        };
        for (const t of kinds) { const b = button('', '', () => pick(t), t.title); b.setAttribute('role', 'tab'); strip.append(b); }
        if (kinds.length) pick(kinds[0]); else { const r = read(d); into.append(...draw(r.list)); }
        return [banner && el('img', { className: 'ban', alt: '', src: banner }), el('div', { className: 'prof' }, avatar(im), el('div', { className: 'tx' }, el('h2', {}, s.title), el('p', {}, dot(facts)))), el('div', { className: 'btns' }, subscribeButton(s.id, s.title, !!upd.subscribed), upd.subscribed ? button('pill', '', () => groupsOf(s.id, s.title), icon('group', 20), 'Groups') : null), strip, into];
      },
      more: (s, r) => { s.into.lastChild.append(...draw(r.list.map((i) => ({ ...i, by: '', avatar: '', byId: '' })))); return []; },
    },
    search: {
      head(s) {
        const input = el('input', { type: 'search', placeholder: 'Search YouTube', 'aria-label': 'Search YouTube', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, enterKeyHint: 'search', value: s.query || '' });
        const clear = iconButton('close', 'Clear', () => { input.value = ''; type(); input.focus(); }, '', 20);
        const type = () => { clear.hidden = !input.value; s.typing = true; suggest(s, input.value.trim()); };
        s.run = (q) => { input.value = q; input.blur(); clear.hidden = false; s.typing = false; s.query = q; s.filter = null; s.groups = null; store.set('searches', [q, ...store.get('searches', []).filter((x) => x !== q)].slice(0, 15)); s.sc.scrollTop = 0; load(s); };
        s.fill = (q) => { input.value = q; input.focus(); type(); };
        input.addEventListener('input', type); input.addEventListener('focus', type);
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) s.run(input.value.trim()); });
        s.input = input; clear.hidden = !s.query;
        const form = el('div', { className: 'row1 sub' }, iconButton('back', 'Back', () => { if (s.typing && s.query) { input.value = s.query; input.blur(); s.typing = false; load(s); } else goBack(); }), el('div', { className: 'find' }, input, clear));
        s.chipBox = el('div'); return [form, s.chipBox];
      },
      wait: waitCards, keepHead: true,
      async body(s) {
        if (!s.query) { suggest(s, ''); return null; }
        s.typing = false;
        const d = await api('search', s.filter ? { query: s.query, params: s.filter } : { query: s.query });
        if (s.typing) return null;
        const groups = find(d, 'searchFilterGroupRenderer').map((g) => ({ title: text(g.title), list: find(g, 'searchFilterRenderer').map((f) => ({ title: text(f.label), on: f.status === 'FILTER_STATUS_SELECTED', params: (first(f, 'searchEndpoint') || {}).params || '' })) })).filter((g) => g.list.length);
        if (groups.length) s.groups = groups;
        const use = (p) => { s.filter = p; s.sc.scrollTop = 0; load(s); };
        if (s.groups) { const t = s.groups[0].list; s.chipBox.replaceChildren(chipRow([...t.map((f, i) => ({ title: i ? f.title : f.title || 'All', on: f.on, run: () => use(f.params) })), ...s.groups.slice(1).map((g) => { const on = g.list.find((f, i) => f.on && i); return { title: on ? on.title : g.title, on: !!on, more: true, run: () => sheet(g.title, g.list.map((f) => ({ title: f.title, on: f.on, run: () => use(f.params) }))) }; })])); s.scr.style.setProperty('--head', '96px'); }
        const r = read(d); s.next = r.next; s.big = true;
        const l = r.list.filter((i) => i.kind !== 'head');
        return l.length ? draw(l, true) : [note('No results', 'Try other words.')];
      },
      more: (s, r) => draw(r.list.filter((i) => i.kind !== 'head'), true),
    },
    group: {
      head: (s) => [headOf((groups.find((g) => g.id === s.id) || {}).name || 'Group')], wait: waitRows,
      async body(s) {
        const g = groups.find((x) => x.id === s.id), l = await myChannels(); if (!g) return [note('This group is gone', '')];
        if (!l.length) return [note('No channels', 'Subscribe to channels first.')];
        const line = (c) => { const b = button('who', '', () => { const on = !g.ch.includes(c.id); g.ch = on ? [...g.ch, c.id] : g.ch.filter((x) => x !== c.id); saveGroups(); b.setAttribute('aria-checked', String(on)); }, avatar(c.avatar), el('span', { className: 'tx' }, el('span', { className: 'tt' }, c.title)), icon('check')); b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', String(g.ch.includes(c.id))); return b; };
        const rows = l.map((c) => [c.title.toLowerCase(), line(c)]), input = el('input', { type: 'search', placeholder: 'Find a channel', 'aria-label': 'Find a channel', autocomplete: 'off', spellcheck: false, on: { input: () => { const q = input.value.trim().toLowerCase(); for (const [t, n] of rows) n.hidden = !t.includes(q); } } });
        return [l.length > 8 ? el('div', { className: 'inbox' }, el('div', { className: 'find' }, input)) : null, ...rows.map((x) => x[1])];
      },
    },
    settings: {
      head: () => [headOf('Settings')],
      body(s) {
        const sw = (k, title, hint) => { const b = button('set', '', () => { setPref(k, !prefs[k]); b.setAttribute('aria-checked', String(prefs[k])); applied(k); }, el('span', {}, title, el('small', {}, hint)), el('i', { className: 'sw' })); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(prefs[k])); return b; };
        const pick = (k, title, l, show) => button('set', '', () => sheet(title, l.map((v) => ({ title: show(v), on: prefs[k] === v, run: () => { setPref(k, v); applied(k); load(s); } }))), el('span', {}, title), el('em', {}, show(prefs[k])));
        return [el('h2', { className: 'hd' }, 'What you see'), sw('feed', 'Recommendations on Home', 'Off: Home shows only your subscriptions'), sw('related', 'Suggested videos', 'Below the video you are watching'), sw('comments', 'Comments', 'Below the video you are watching'), sw('shorts', 'Shorts', 'In Home, Subscriptions, search and channels'), sw('upcoming', 'Upcoming premieres and streams', 'Off: they show once you can watch them'), sw('resume', 'Continue watching', 'A row on Home with videos you did not finish'),
          el('h2', { className: 'hd' }, 'Watched videos'), sw('hideSubs', 'Hide in Subscriptions', 'You can still show them from the page itself'), sw('hideHome', 'Hide on Home', 'Also the ones you marked as watched'), pick('seenAt', 'Counts as watched', [1, 50, 75, 90], (v) => (v === 1 ? 'When it starts' : `After ${v}%`)), button('set', '', () => sure('Forget every video you marked as watched or not watched?', 'Forget', () => { for (const k of Object.keys(marks)) delete marks[k]; saveNow(); applied('hideSubs'); toast('Marks cleared'); }), el('span', {}, 'Clear my watched marks', el('small', {}, 'They are kept only on this phone. Your YouTube history stays.'))),
          el('h2', { className: 'hd' }, 'Ratings'), sw('dislikes', 'Dislike count', 'On the video page'), sw('bars', 'Rating bars', 'Under thumbnails: blue is likes, grey is dislikes'), el('p', { className: 'mm', style: 'padding:0 16px 8px;display:block' }, 'Estimates from ', el('a', { className: 'a', href: 'https://returnyoutubedislike.com/', target: '_blank', rel: 'noopener noreferrer' }, 'Return YouTube Dislike'), '. It gets the ids of the videos shown, not your account.'),
          el('h2', { className: 'hd' }, 'What keeps you here'), sw('autoplay', 'Autoplay', 'Start a suggested video when one ends. Playlists and your queue always continue.'), sw('endless', 'Endless Home', 'Off: Home stops after a few pages, with a button for more'),
          el('h2', { className: 'hd' }, 'Player'), pick('step', 'Double tap skips', [5, 10, 15, 20, 30, 60], (v) => `${v} seconds`), pick('speed', 'Normal speed', [.75, 1, 1.25, 1.5, 1.75, 2], (v) => `${v}×`), button('set', '', gestures, el('span', {}, 'All gestures'), icon('right', 18)),
          el('h2', { className: 'hd' }, 'More'), button('set', '', () => { store.set('searches', []); toast('Search history on this phone cleared'); }, el('span', {}, 'Clear recent searches', el('small', {}, 'Only the ones kept on this phone'))), button('set', '', () => original(true), el('span', {}, 'YouTube’s own page', el('small', {}, 'For account settings, uploads and anything missing here'))),
          signedIn() ? null : button('set', '', signIn, el('span', {}, 'Sign in')), el('p', { className: 'mm', style: 'padding:16px;text-align:center' }, `My YouTube ${VERSION}`)];
      },
    },
  };
  const gestures = () => sheet('Gestures', [], el('div', {}, el('h2', {}, 'Gestures'), el('div', { className: 'about' }, ['Tap the video: show or hide the buttons', `Double tap left or right: skip ${prefs.step} seconds, keep tapping for more`, 'Hold: double speed', 'Slide sideways: move through the video', 'Two-finger double tap: next or previous chapter', 'Swipe up: full screen', 'Swipe down: leave full screen, or shrink the video', 'Pinch in full screen: fill the screen', 'Small video: swipe up to open, sideways or down to close', 'Hold a video in a list: more options', 'Swipe from the left edge: back', 'Pull a page down: refresh'].join('\n'))));
  function applied(k) { if (/feed|shorts|endless|hide|resume|upcoming|bars|seenAt/.test(k)) for (const s of Object.values(stacks).flat()) if (s.name !== 'settings') { s.done = 0; if (s.name === 'home' && /feed/.test(k)) { s.chips = null; s.pick = 0; } } if (/related|comments|shorts|dislikes|bars/.test(k) && cur) drawWatch(); }
  // --- feeds that know what you have watched ---
  async function subscriptions(s, full) {
    const [d] = await Promise.all([browse('FEsubscriptions', '', '/feed/subscriptions'), within(2500, sync()).catch(() => {})]), r = read(d);
    Object.assign(s, { next: r.next, pages: 0, feed: 'subs', full: !!full, dry: 0, items: r.list.filter((i) => i.kind !== 'head') });
    s.who = full ? find(d, 'channelListSubMenuAvatarRenderer').map((c) => ({ id: channelIn(c.navigationEndpoint), avatar: image(c.thumbnail, 88), name: text(c.title) || (((c.accessibility || {}).accessibilityData) || {}).label || '' })).filter((c) => c.id) : [];
    if (!r.list.length) return [note('No new videos', 'Subscribe to channels and their videos show here.')];
    return feedNodes(s);
  }
  const groupNow = (s) => (s.full && groups.find((g) => g.id === s.group)) || null;
  const hiding = (s) => (s.hide === undefined ? (s.feed === 'home' ? prefs.hideHome : prefs.hideSubs) : s.hide);
  const inGroup = (s, it) => { const g = groupNow(s); return !g || g.ch.includes(it.byId); };
  const visible = (s, it) => it.kind === 'head' || ((prefs.upcoming || !it.soon) && inGroup(s, it) && !(hiding(s) && isSeen(it)));
  function feedNodes(s) {
    s.sec = null; s.toolBox = s.feed === 'subs' ? el('div', { className: 'tools' }) : null; s.resumeBox = prefs.resume && s.name === 'home' && !s.pick ? el('div') : null;
    if (s.toolBox) tools(s); if (s.resumeBox) fillResume(s);
    const l = cards(s, s.items); if (!l.length) s.dry += 1;
    return [s.resumeBox, s.who && s.who.length && !groupNow(s) ? el('div', { className: 'faces' }, s.who.map((c) => button('', c.name || 'Channel', () => openChannel(c.id, c.name), avatar(c.avatar))), button('all', '', () => push({ name: 'channels' }), 'All')) : null, s.toolBox, ...l];
  }
  function repaint(s, keepAt, dry) { const at = s.sc.scrollTop; s.dry = dry || 0; s.bar.classList.remove('up'); s.sc.replaceChildren(...feedNodes(s).filter(Boolean)); s.sc.scrollTop = keepAt ? at : 0; if (shown === s) grow(); }
  function moreCards(s, r) {
    const have = new Set(s.items.map((i) => i.kind + i.id)), l = r.list.filter((i) => (i.kind === 'head' ? s.feed === 'home' : !have.has(i.kind + i.id)));
    s.items.push(...l); const before = s.shownCount, out = cards(s, l); s.dry = s.shownCount > before ? 0 : s.dry + 1; tools(s);
    return out;
  }
  // Cards for a feed. Subscriptions are sorted into days, which you can fold.
  function cards(s, l) {
    const from = { feed: true, check: s.feed === 'subs' }, open2 = l.filter((it) => visible(s, it)).filter((it, i, a) => it.kind !== 'head' || (a[i + 1] && a[i + 1].kind !== 'head'));
    if (!s.sec) s.shownCount = 0;
    s.shownCount = (s.shownCount || 0) + open2.length;
    if (s.feed === 'home') { s.sec = {}; return draw(open2, true, from); }
    const out = []; let part = [];
    const flush = () => { if (part.length) s.sec.into.append(...draw(part, true, from)); part = []; };
    s.shut = s.shut || new Set();
    if (!s.sec) s.sec = { name: null };
    for (const it of open2) {
      const name = dayOf(it) || s.sec.name || '';
      if (name !== s.sec.name || !s.sec.into) {
        flush(); const into = el('div'), box1 = el('div', { className: 'sec' }), head = name && button('sech', '', () => { const shut = box1.classList.toggle('shut'); head.setAttribute('aria-expanded', String(!shut)); if (shut) s.shut.add(name); else s.shut.delete(name); }, name, icon('down', 18));
        if (head) { head.setAttribute('aria-expanded', String(!s.shut.has(name))); if (s.shut.has(name)) box1.classList.add('shut'); }
        box1.append(...[head, into].filter(Boolean)); out.push(box1); s.sec = { name, into };
      }
      part.push(it);
    }
    flush();
    return out;
  }
  function tools(s) {
    if (!s.toolBox) return;
    const l = s.items.filter((i) => i.kind === 'video' && inGroup(s, i)), n = l.filter(isSeen).length, on = hiding(s), left = l.filter((i) => !isSeen(i) && !i.live && !i.soon);
    s.toolBox.replaceChildren(el('span', {}, n ? (on ? `${n} watched hidden` : `${n} watched`) : '', n ? button('', '', () => { s.hide = !on; repaint(s); }, on ? 'Show' : 'Hide') : null), ...(left.length ? [button('', '', () => {
      left.forEach((i) => setMark(i.id, true)); repaint(s, false, 99);
      toast(`${left.length} marked as watched`, 'Undo', () => { left.forEach((i) => { delete marks[i.id]; }); saveSoon(); repaint(s); });
    }, 'Mark all watched')] : []));
    s.toolBox.hidden = !n && !left.length;
  }
  // Says so when there is nothing new left, instead of digging through old pages.
  function caughtUp(s) {
    if (!s.items.length) return !s.next;
    const end = !s.next, dry = s.dry >= (groupNow(s) ? 6 : 3);
    if (!end && !dry) return false;
    if ((dry || !s.sc.querySelector('.card')) && !s.sc.querySelector('.stop')) {
      const g = groupNow(s), empty = g && !g.ch.length;
      s.sc.append(el('div', { className: 'note stop' }, el('b', {}, empty ? 'No channels yet' : 'You’re all caught up'), el('p', {}, empty ? `Choose which channels belong in ${g.name}.` : 'No new videos to watch here.'), empty ? button('pill white', '', () => push({ name: 'group', id: g.id }), 'Choose channels') : end ? null : button('pill', '', () => { s.dry = 0; s.sc.querySelector('.stop').remove(); grow(true); }, 'Look further back')));
    }
    return end || dry;
  }
  function mark(it, on, quiet) {
    const was = marks[it.id]; setMark(it.id, on); touch1(it.id, true);
    if (!quiet) toast(on ? 'Marked as watched' : 'Marked as not watched', 'Undo', () => { if (was === undefined) delete marks[it.id]; else marks[it.id] = was; saveSoon(); for (const s of [stacks.home[0], stacks.subs[0]]) if (s.feed && s.done) { if (s === shown) repaint(s, true); else s.redo = true; } });
  }
  // Brings one video up to date wherever it is listed. leave: it may also go away.
  function touch1(id, leave) {
    for (const s of [stacks.home[0], stacks.subs[0]]) {
      if (!s.feed || !s.done || !s.sc) continue;
      for (const n of s.sc.querySelectorAll('.card')) {
        if (!n.it || n.it.id !== id) continue;
        if (leave && !visible(s, n.it)) { n.style.height = n.offsetHeight + 'px'; n.offsetHeight; n.classList.add('gone'); n.style.height = 0; setTimeout(() => { const b = n.closest('.sec'); n.remove(); if (b && !b.querySelector('.card,.li,.shorty')) b.remove(); if (s === shown) { if (!s.sc.querySelector('.card')) s.dry = Math.max(s.dry, 1); grow(); } }, 240); } else n.replaceWith(card(n.it, n.from));
      }
      tools(s); if (s.resumeBox) fillResume(s);
    }
  }
  function fillResume(s) {
    const show = () => { const l = unfinished(), key = l.map((i) => i.id + pctOf(i)).join(); if (s.resumeBox.dataset.k === key) return; s.resumeBox.dataset.k = key; s.resumeBox.replaceChildren(...(l.length ? [el('h2', { className: 'hd' }, 'Continue watching'), el('div', { className: 'side' }, l.map((it) => { const n = button('cont', '', () => open1(it), rateIt(el('span', { className: 'th' }, thumb(it, 320)), it), el('span', { className: 'tt' }, it.title), el('span', { className: 'mm' }, it.by)); onHold(n, () => menu(it, n)); return n; }))] : [])); };
    show(); sync().then(() => { if (s.resumeBox) show(); });
  }
  // --- groups ---
  function groupChips(s) {
    const use = (id) => { s.group = id; bar(s); if (s.done && s.items) repaint(s); };
    return chipRow([{ title: 'All', on: !groupNow({ ...s, full: true }), run: () => use('') }, ...groups.map((g) => ({ title: g.name, on: g.id === s.group, more: g.id === s.group, run: () => (g.id === s.group ? editGroup(g, s) : use(g.id)) })), { title: groups.length ? '+' : '+ New group', run: () => newGroup() }]);
  }
  const newGroup = (ch) => ask('New group', 'Tech, News, Cooking…', 'Create', (name) => { const g = { id: 'g' + Date.now(), name, ch: ch ? [ch] : [] }; groups.push(g); saveGroups(); if (ch) { toast(`Added to ${name}`); return; } stacks.subs[0].group = g.id; saveGroups(); push({ name: 'group', id: g.id }); });
  const editGroup = (g, s) => sheet(g.name, [{ title: 'Choose channels', icon: 'user', value: String(g.ch.length), run: () => push({ name: 'group', id: g.id }) }, { title: 'Rename', icon: 'edit', run: () => ask('Rename group', 'Name', 'Save', (name) => { g.name = name; saveGroups(); }, g.name) },
    { title: 'Delete group', icon: 'trash', run: () => sure(`Delete the group "${g.name}"? You stay subscribed.`, 'Delete', () => { groups = groups.filter((x) => x !== g); s.group = ''; saveGroups(); repaint(s); }) }]);
  const groupsOf = (id, name) => sheet(`Groups for ${name}`, [...groups.map((g) => { const on = g.ch.includes(id); return { title: g.name, on, run: () => { g.ch = on ? g.ch.filter((x) => x !== id) : [...g.ch, id]; saveGroups(); toast(on ? `Removed from ${g.name}` : `Added to ${g.name}`); } }; }), { title: 'New group', icon: 'plus', run: () => newGroup(id) }]);
  let suggestTurn = 0;
  async function suggest(s, q) {
    const mine = suggestTurn += 1, line = (t, old) => el('div', { className: 'sg' }, button('', '', () => s.run(t), icon(old ? 'history' : 'search', 22), t), old ? iconButton('close', `Forget ${t}`, () => { store.set('searches', store.get('searches', []).filter((x) => x !== t)); suggest(s, q); }, '', 18) : iconButton('arrow', `Use ${t}`, () => s.fill(t), '', 20));
    s.turn = {}; s.next = null; s.chipBox.replaceChildren(); s.scr.style.removeProperty('--head'); s.done = Date.now();
    const recent = store.get('searches', []).filter((x) => x.toLowerCase().startsWith(q.toLowerCase()) && x !== q).slice(0, q ? 3 : 15);
    if (!q || !s.sc.querySelector('.sg')) s.sc.replaceChildren(...recent.map((t) => line(t, true)));
    if (!q) return;
    await wait(120); if (mine !== suggestTurn) return;
    try {
      const t = await (await fetch(`/complete/search?ds=yt&client=youtube-reduced&gs_ri=youtube-reduced&hl=${cfg('HL') || 'en'}&gl=${cfg('GL') || ''}&q=${encodeURIComponent(q)}`, { credentials: 'same-origin' })).text();
      const l = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1))[1].map((x) => (Array.isArray(x) ? x[0] : x)).filter((x) => typeof x === 'string' && !recent.includes(x));
      if (mine === suggestTurn && s.typing) s.sc.replaceChildren(...recent.map((x) => line(x, true)), ...l.slice(0, 12).map((x) => line(x)));
    } catch (e) { /* suggestions are a bonus */ }
  }

  // ---------- moving between screens ----------
  function build(s) {
    s.sc = el('div', { className: 'body' }); s.bar = el('div', { className: 'bar' }); s.pull = el('div', { className: 'spin pull' }); s.edge = el('div', { className: 'edge' });
    s.scr = el('div', { className: 'scr' }, s.pull, s.sc, s.bar, el('div', { className: 'lid' }), s.edge);
    let last = 0, acc = 0;
    s.sc.addEventListener('scroll', () => { // the bar makes room while you scroll down, and returns when you scroll up
      const y = clamp(s.sc.scrollTop, 0, s.sc.scrollHeight - s.sc.clientHeight), d = y - last; last = y;
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
      if (y < 60) s.bar.classList.remove('up'); else if (acc > 24) s.bar.classList.add('up'); else if (acc < -24) s.bar.classList.remove('up');
      if (s === shown) grow();
    }, { passive: true });
    const D = SCREENS[s.name];
    if (D.wait) follow(s.sc, {
      claim: (dx, dy) => s.sc.scrollTop <= 0 && dy > 0 && dy > Math.abs(dx), begin: (ax, dx, dy) => ax === 'y' && dy > 0 && s.sc.scrollTop <= 0 && !s.pull.classList.contains('go') && !(s.name === 'search' && s.typing),
      move: (dx, dy) => { const y = Math.max(0, dy) * .45; s.sc.style.cssText = `transform:translateY(${y}px)`; s.pull.style.opacity = Math.min(1, y / 60); s.pull.style.transform = `rotate(${y * 4}deg)`; },
      end: (dx, dy) => { if (dy * .45 > 56) refresh(s); else { s.sc.style.cssText = 'transition:transform .2s'; s.pull.style.opacity = 0; } },
    });
    follow(s.edge, {
      claim: () => true, begin: (ax, dx) => ax === 'x' && dx > 0 && stacks[tab].length > 1,
      move: (dx) => { const under = stacks[tab][stacks[tab].length - 2]; if (under.scr && !under.scr.isConnected) { view.prepend(under.scr); under.sc.scrollTop = under.at || 0; } s.scr.style.cssText = `transform:translateX(${Math.max(0, dx)}px);box-shadow:-8px 0 24px rgba(0,0,0,.5)`; if (under.scr) under.scr.style.transform = `translateX(${-25 * (1 - dx / innerWidth)}%)`; },
      end: (dx, dy, vx) => { const under = stacks[tab][stacks[tab].length - 2]; if (dx > innerWidth * .33 || vx > .4) goBack(); else { s.scr.style.cssText = 'transition:transform .2s'; setTimeout(() => { if (shown === s && under.scr) under.scr.remove(); s.scr.style.cssText = ''; }, 200); } },
    });
    bar(s);
  }
  const bar = (s) => { const l = (SCREENS[s.name].head(s) || []).filter(Boolean); s.bar.replaceChildren(...l); s.scr.style.setProperty('--head', l.some((n) => n.className === 'chips') ? '96px' : '48px'); };
  function go(way, old) {
    const s = topOf(), before = shown; shown = s;
    closeSheet();
    if (before && before !== s && before.sc.isConnected) before.at = before.sc.scrollTop;
    if (!s.scr) build(s);
    s.scr.style.cssText = s.scr.style.cssText.replace(/(transform|transition|box-shadow)[^;]*;?/g, '');
    s.edge.hidden = stacks[tab].length < 2;
    const at = s.at || 0;
    if (way && before && before.scr && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const a = way === 'in' ? s.scr : before.scr, b = way === 'in' ? before.scr : s.scr, from = way === 'in' ? 100 : 0;
      if (!s.scr.isConnected) { if (way === 'in') view.append(s.scr); else view.prepend(s.scr); }
      const o = { duration: 240, easing: 'cubic-bezier(.2,.85,.25,1)' }, x0 = way === 'in' ? 'translateX(100%)' : a.style.transform || 'translateX(0)';
      b.animate([{ transform: way === 'in' ? 'none' : 'translateX(-25%)' }, { transform: way === 'in' ? 'translateX(-25%)' : 'none' }], o);
      a.animate([{ transform: x0 }, { transform: from ? 'none' : 'translateX(100%)' }], o).onfinish = () => { if (shown !== before) before.scr.remove(); };
      if (!from) a.style.transform = 'translateX(100%)';
    } else { view.replaceChildren(s.scr); }
    s.sc.scrollTop = at;
    nav.querySelectorAll('button').forEach((b) => { const on = b.dataset.name === tab; if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); b.replaceChildren(icon(b.dataset.name, 24, on && b.dataset.name !== 'history'), b.dataset.label); if (on && b.dataset.name !== 'history') b.querySelector('svg').style.cssText = b.dataset.name === 'subs' ? 'fill-rule:evenodd;stroke-width:1.2' : 'stroke:var(--bg);stroke-width:1.2'; });
    const D = SCREENS[s.name];
    if (s.redo && s.done && s.items) repaint(s); s.redo = false; if (s.resumeBox) fillResume(s);
    if (!s.done) load(s); else if (D.fresh && Date.now() - s.done > D.fresh * 60000 && s.sc.scrollTop < 40) load(s, true); else grow();
    if (s.name === 'search' && !s.query && way === 'in') s.input.focus();
  }
  async function load(s, quiet) {
    if (!s.scr) build(s);
    const D = SCREENS[s.name], mine = s.turn = {};
    if (D.wait && !quiet) { s.next = null; s.sc.replaceChildren(...D.wait()); }
    let out, ok = true;
    try { out = await D.body(s); } catch (e) {
      if (quiet) { toast('Could not refresh'); return; }
      ok = false; out = [note('Something went wrong', e.message, button('pill white', '', () => load(s), 'Try again'), button('pill', '', () => original(true), 'YouTube’s own page'))];
    }
    if (s.turn !== mine || !out) return;
    s.sc.replaceChildren(...out.flat(9).filter(Boolean)); s.done = ok ? Date.now() : 0;
    if (shown === s) grow();
  }
  async function refresh(s) {
    s.pull.classList.add('go'); s.pull.style.opacity = 1; s.sc.style.cssText = 'transition:transform .2s;transform:translateY(52px)';
    await load(s, true);
    s.pull.classList.remove('go'); s.pull.style.cssText = ''; s.sc.style.cssText = 'transition:transform .2s'; setTimeout(() => { s.sc.style.cssText = ''; }, 220);
  }
  // Loads more when the end of the page comes near. Home stops after a few pages, unless you want it endless.
  async function grow(asked) {
    const s = shown;
    if (s && s.sc && s.feed && s.done && !s.busy && !asked && caughtUp(s)) return;
    if (!s || !s.sc || s.busy || !s.next || (!asked && s.sc.scrollTop + s.sc.clientHeight < s.sc.scrollHeight - 1400)) return;
    if (s.name === 'home' && !prefs.endless && !asked && (s.pages || 0) >= 3) { if (!s.sc.querySelector('.stop')) s.sc.append(el('div', { className: 'note stop', style: 'padding:24px 32px' }, el('p', {}, 'That’s it for now.'), button('pill', '', () => { s.pages = 0; s.sc.querySelector('.stop').remove(); grow(true); }, 'Show more'))); return; }
    s.busy = true; const turn = s.turn, turn2 = s.turn2, token = s.next, w = ring(); s.sc.append(w);
    try {
      const r = read(await api(s.name === 'search' ? 'search' : 'browse', { continuation: token }));
      if (s.turn === turn && s.turn2 === turn2) { s.next = r.next === token ? null : r.next; s.pages = (s.pages || 0) + 1; const D = SCREENS[s.name]; w.before(...(D.more ? D.more(s, r) : draw(r.list, s.big)).filter(Boolean)); }
    } catch (e) { if (s.turn === turn) { s.next = null; w.before(note('', 'Could not load more.', button('pill', '', (ev) => { ev.currentTarget.parentNode.remove(); s.next = token; grow(true); }, 'Try again'))); } }
    w.remove(); s.busy = false;
    if (shown === s && s.next !== token) grow();
  }
  function openTab(name) {
    shrink();
    if (name !== tab) { tab = name; go(); return; }
    if (stacks[tab].length > 1) { const old = shown; stacks[tab].length = 1; go('out', old); return; }
    if (shown.sc.scrollTop > 0) { shown.bar.classList.remove('up'); shown.sc.scrollTo({ top: 0, behavior: 'smooth' }); } else refresh(shown);
  }
  function subscribeButton(id, name, on, small) {
    const b = button('pill', '', () => {
      if (mustSignIn()) return;
      const set = (v) => { on = v; show(); attempt(() => api(v ? 'subscription/subscribe' : 'subscription/unsubscribe', { channelIds: [id] }), v ? 'Subscribed' : 'Unsubscribed').then((ok) => { if (!ok) { on = !v; show(); } else stacks.subs[0].done = 0; }); };
      if (on) sure(`Unsubscribe from ${name || 'this channel'}?`, 'Unsubscribe', () => set(false)); else set(true);
    });
    const show = () => { b.className = 'pill' + (on ? '' : ' white'); b.textContent = on ? 'Subscribed' : 'Subscribe'; };
    show(); if (small) b.style.height = '36px';
    return b;
  }

  // ---------- the player: YouTube's own, moved and steered from here ----------
  const mp = () => document.getElementById('movie_player'), box = () => document.getElementById('player-container-id'), vid = () => document.querySelector('#movie_player video');
  const call = (name, ...a) => { const m = mp(); try { return m && m[name] ? m[name](...a) : undefined; } catch (e) { return undefined; } };
  let cur = null, info = null, watchTurn = 0, over1 = false, loop = false, asked = 0, retried = false;
  let queue = null; const past = []; // queue: { title, list, i }
  const P = { p: 0, mode: 'none', wide: false, fill: false, dx: 0, frame: 0 }; // p: 1 is open, 0 is the small video
  const playing = () => call('getPlayerState') === 1 || call('getPlayerState') === 3;
  const now = () => call('getCurrentTime') || 0, total = () => call('getDuration') || seconds((cur || {}).len) || 0;
  const isLive = () => !!((call('getVideoData') || {}).isLive);

  function play(it, q) {
    if (cur && cur.id !== it.id) past.push(cur);
    if (q) queue = q.list.length > 1 ? q : null; else if (queue) { const i = queue.list.findIndex((x) => x.id === it.id); if (i >= 0) queue.i = i; else if (!it.keep) queue = null; }
    start(it);
  }
  function start(it) {
    cur = { ...it }; info = null; over1 = false; asked = Date.now(); retried = false; loop = false; closePanel();
    const m = mp();
    if (!m || !m.loadVideoById) { // the page has no player yet: let YouTube open its own watch page, and carry on there
      store.set('open', { it: cur, queue, at: Date.now() });
      location.href = `/watch?v=${it.id}${it.start ? `&t=${it.start}` : ''}`; return;
    }
    call('loadVideoById', { videoId: it.id, startSeconds: it.start || 0 });
    if (call('isMuted')) call('unMute');
    call('playVideo'); call('setPlaybackRate', prefs.speed);
    showPlayer();
  }
  function showPlayer() {
    if (P.mode === 'none') { P.p = 0; P.mode = 'on'; html.setAttribute('data-my-youtube-video', ''); view.classList.add('lift'); strip.hidden = watch.hidden = ctl.hidden = false; }
    drawWatch(); loadWatch(); animate(1); lockScreen(); tick();
  }
  function closePlayer() {
    cancelAnimationFrame(P.frame); call('pauseVideo'); if (cur) { const id = cur.id; setTimeout(() => touch1(id), 0); saveNow(); } call('stopVideo');
    P.mode = 'none'; P.p = 0; P.dx = 0; if (P.wide) setWide(false); cur = null; info = null; queue = null; past.length = 0; watchTurn += 1;
    html.removeAttribute('data-my-youtube-video'); view.classList.remove('lift'); strip.hidden = watch.hidden = ctl.hidden = true; nav.style.transform = '';
    const b = box(); if (b) for (const k of ['width', 'height', 'transform']) b.style.removeProperty(k);
  }
  const shrink = () => { if (P.mode === 'on') { if (P.wide) setWide(false); animate(0); } };

  // --- where the video sits ---
  const probe = el('div', { style: 'position:fixed;visibility:hidden;padding:var(--top) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)' });
  let safe = { t: 0, r: 0, b: 0, l: 0 };
  const measure = () => { const c = getComputedStyle(probe); safe = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 }; };
  const ratio = () => { const v = vid(); return v && v.videoWidth ? v.videoWidth / v.videoHeight : 16 / 9; };
  const G = { w: 0, h: 0, y1: 0, y0: 0, s0: .27, rot: false }; // size of the video, and its place when open and when small
  function geometry() {
    const W = innerWidth, H = innerHeight;
    if (P.wide) { G.rot = H > W && ratio() > 1; G.w = G.rot ? H : W; G.h = G.rot ? W : H; } else { G.rot = false; G.w = W; G.h = Math.round(clamp(W / ratio(), W * 9 / 16, H * .56)); }
    const navH = nav.offsetHeight; G.y1 = safe.t; G.y0 = H - navH - 60; G.s0 = 60 / Math.round(W * 9 / 16); if (!P.wide && G.h * G.s0 > 60) G.s0 = 60 / G.h;
  }
  function place() {
    if (P.mode === 'none') return;
    const b = box(), p = P.p; if (!b) return;
    let t;
    if (P.wide) t = G.rot ? `translate3d(${G.h}px,0,0) rotate(90deg)` : 'translate3d(0,0,0)';
    else t = `translate3d(${P.dx}px,${lerp(G.y0, G.y1, p)}px,0) scale(${p > .35 ? 1 : lerp(G.s0, 1, Math.max(0, p) / .35)})`;
    const size = `${G.w}x${G.h}`;
    if (b.dataset.size !== size || b.style.width !== G.w + 'px') { b.dataset.size = size; b.style.setProperty('width', G.w + 'px', 'important'); b.style.setProperty('height', G.h + 'px', 'important'); ctl.style.width = G.w + 'px'; ctl.style.height = G.h + 'px'; page.style.top = safe.t + G.h + 'px'; gap.style.height = safe.t + G.h + 'px'; }
    if (!P.wide) ui.sGap.style.cssText = `flex:none;width:${G.w * G.s0}px`;
    b.style.setProperty('transform', t, 'important'); ctl.style.transform = t;
    watch.style.transform = `translate3d(0,${lerp(G.y0 - G.y1, 0, p)}px,0)`; watch.style.opacity = P.wide ? 1 : clamp((p - .12) / .3, 0, 1); watch.style.visibility = p < .13 ? 'hidden' : '';
    nav.style.transform = p > 0 ? `translate3d(0,${Math.min(1, p) * 100}%,0)` : ''; strip.style.opacity = clamp(1 - p / .3, 0, 1); strip.style.visibility = p > .3 ? 'hidden' : ''; strip.style.transform = `translate3d(${P.dx}px,${p > 0 ? (lerp(G.y0, G.y1, p) - G.y0) * .3 : 0}px,0)`;
    ctl.classList.toggle('mini', p < .98); html.toggleAttribute('data-my-youtube-small', p < .98);
  }
  function animate(to, then) {
    cancelAnimationFrame(P.frame); geometry();
    const from = P.p, dx = P.dx, t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 280;
    if (to === 0) { controls(false); page.blur(); if (cur) touch1(cur.id); }
    (function step() { const k = clamp((performance.now() - t0) / ms, 0, 1), e = 1 - Math.pow(1 - k, 3); P.p = k === 1 ? to : lerp(from, to, e); P.dx = lerp(dx, 0, e); place(); if (k < 1) P.frame = requestAnimationFrame(step); else if (then) then(); })();
  }
  function setWide(on) {
    if (P.mode === 'none' || P.wide === on) return;
    P.wide = on; P.fill = false; P.p = 1; cancelAnimationFrame(P.frame); P.dx = 0; html.setAttribute('data-my-youtube-video', '');
    ctl.classList.toggle('wide', on); base.style.visibility = on ? 'hidden' : ''; host.style.background = on ? '#000' : ''; closePanel();
    settle();
  }
  function settle() {
    measure(); geometry();
    const s = ctl.style, W = P.wide; // in full screen the buttons keep clear of the notch and the home bar
    const e = G.rot ? { l: safe.t, r: safe.b, t: safe.r, b: safe.l } : safe;
    for (const [k, v] of W ? [['--l', Math.max(12, e.l)], ['--r', Math.max(12, e.r)], ['--t', e.t + 4], ['--b', Math.max(14, e.b)], ['--l0', Math.max(12, e.l)], ['--r0', Math.max(12, e.r)]] : []) s.setProperty(k, v + 'px');
    if (!W) for (const k of ['--l', '--r', '--t', '--b', '--l0', '--r0']) s.removeProperty(k);
    putIcon(ui.full, W ? 'small' : 'full', W ? 'Leave full screen' : 'Full screen', 22); place();
  }
  const setFill = (on) => { if (P.fill === on) return; P.fill = on; html.setAttribute('data-my-youtube-video', on ? 'fill' : ''); flash(on ? 'Zoomed to fill' : 'Original size'); };

  // --- parts of the player ---
  const ui = {};
  ui.play = iconButton('play', 'Play', () => { toggle(); }, 'big', 36, true); ui.prev = iconButton('prev', 'Previous', () => previous(), '', 28, true); ui.next = iconButton('next', 'Next', () => following(true), '', 28, true);
  ui.full = iconButton('full', 'Full screen', () => setWide(!P.wide), '', 22); ui.cc = iconButton('cc', 'Subtitles', () => captions(), '', 24); ui.gear = iconButton('settings', 'Playback settings', () => settings(), '', 24); ui.down = iconButton('down', 'Make small', () => (P.wide ? setWide(false) : shrink()), '', 26);
  ui.time = el('span'); ui.all = el('i'); ui.chapter = button('', 'Chapters', () => { if (P.wide) setWide(false); chaptersPanel(); }); ui.name = el('p');
  ui.track = el('div', { className: 'tr' }); ui.knob = el('div', { className: 'kn' }); ui.seek = el('div', { className: 'seek', role: 'slider', 'aria-label': 'Position in the video', tabIndex: 0 }, ui.track, ui.knob);
  ui.tipPic = el('div'); ui.tipName = el('small'); ui.tipTime = el('span'); ui.tip = el('div', { id: 'tip' }, ui.tipPic, ui.tipName, ui.tipTime);
  ui.fx = el('div', { id: 'fx' }); ui.msg = el('div', { id: 'msg' });
  const ctl = el('div', { id: 'ctl', hidden: true }, ui.msg, el('div', { className: 'ui' }, el('div', { className: 'top' }, ui.down, ui.name, ui.cc, ui.gear), el('div', { className: 'mid' }, ui.prev, ui.play, ui.next), el('div', { className: 'low' }, el('span', {}, ui.time, ' / ', ui.all), el('span', { className: 'cap' }, ui.chapter), ui.full)), el('div', { id: 'load', className: 'spin' }), ui.fx, ui.tip, ui.seek);
  ui.sTitle = el('span', { className: 'tt' }); ui.sBy = el('span', { className: 'mm' }); ui.sPlay = iconButton('play', 'Play', () => toggle(), '', 28, true); ui.sLine = el('i'); ui.sGap = el('span');
  const strip = el('div', { id: 'strip', hidden: true }, ui.sGap, el('div', { className: 'tx' }, ui.sTitle, ui.sBy), ui.sPlay, iconButton('close', 'Close', () => closePlayer(), '', 24), el('span', { className: 'line' }, ui.sLine));
  const page = el('div', { id: 'page' }), gap = el('div', { className: 'gap' }), watch = el('div', { id: 'watch', hidden: true }, gap, page);

  let hideTimer = 0, since = 0;
  function controls(on, stay) {
    clearTimeout(hideTimer); clearTimeout(ui.live);
    ctl.classList.toggle('on', !!on);
    // The buttons only listen a moment later, so the second of two quick taps still means "skip".
    if (on) { since = Date.now(); ui.live = setTimeout(() => ctl.classList.add('live'), 330); tick(); if (!stay) hideTimer = setTimeout(() => { if (call('getPlayerState') === 1 && !scrub.on) controls(false); else controls(true, true); }, 3200); } else ctl.classList.remove('live');
  }
  function flash(...kids) { ui.fx.querySelectorAll('.f').forEach((n) => n.remove()); const n = el('div', { className: 'f go' }, kids); ui.fx.append(n); setTimeout(() => n.remove(), 1000); }
  function toggle() {
    if (over1) { over1 = false; seek(0); call('playVideo'); tick(); return; }
    if (call('getPlayerState') === 1) { call('pauseVideo'); controls(P.p > .9, true); } else { call('playVideo'); if (P.p > .9) controls(true); }
    setTimeout(tick, 60);
  }
  const seek = (t) => { over1 = false; call('seekTo', t, true); setTimeout(tick, 30); };

  // --- touch ---
  const jump = { n: 0, at: 0, side: 0, to: 0, from: 0 };
  function skip(side) {
    const d = total();
    if (jump.side !== side || Date.now() - jump.at > 800) { jump.n = 0; jump.from = jump.to = now(); }
    jump.side = side; jump.at = Date.now(); jump.n += 1; jump.to = clamp(jump.to + side * prefs.step, 0, d ? d - 1 : 1e9);
    seek(jump.to); controls(false);
    ui.fx.replaceChildren(el('div', { className: 's ' + (side < 0 ? 'l' : 'r') }, icon(side < 0 ? 'rew' : 'fwd', 30, true), `${jump.n * prefs.step} seconds`));
  }
  // A double tap is told by where and when the finger comes down, never by how it is lifted:
  // the iPhone may cancel a touch or see a quick tap as a small move.
  const press = { at: 0, x: 0, y: 0, skipped: false };
  function pressed(x, y) {
    const t = Date.now(), side = x < G.w / 2 ? -1 : 1;
    const again = t - press.at < 450 && Math.hypot(x - press.x, y - press.y) < 110, more = t - jump.at < 800 && jump.side === side;
    Object.assign(press, { at: t, x, y, skipped: again || more });
    if (press.skipped) skip(side);
    return press.skipped;
  }
  let holdTimer = 0, fast = false;
  const slow = () => { clearTimeout(holdTimer); if (!fast) return false; fast = false; call('setPlaybackRate', rate); ui.fx.replaceChildren(); return true; };
  let rate = 1;
  const local = (x, y) => (P.wide && G.rot ? [y, innerWidth - x] : [x, y]);
  let drag = '', onButton = false;
  ctl.addEventListener('touchstart', (e) => { const b = e.target.closest('button'); onButton = !!b && (ctl.classList.contains('live') || ui.msg.contains(b)); }, { passive: true, capture: true });
  follow(ctl, {
    own: true, slop: 26, map: local,
    down: (x, y) => {
      drag = ''; clearTimeout(holdTimer); if (P.p < .98 || onButton) return;
      if (!pressed(x, y)) holdTimer = setTimeout(() => { if (call('getPlayerState') !== 1) return; fast = true; rate = call('getPlaybackRate') || prefs.speed; call('setPlaybackRate', 2); controls(false); ui.fx.replaceChildren(el('div', { className: 'f' }, '2×', icon('fwd', 16, true))); }, 480);
    },
    off: () => { clearTimeout(holdTimer); slow(); },
    moved: () => { if (!fast) clearTimeout(holdTimer); },
    claim: () => !onButton,
    begin: (ax, dx, dy) => { if (fast || (press.skipped && !onButton)) return false; if (P.p < .98) drag = ax === 'x' || dy > 0 ? (ax === 'x' ? 'away' : 'drop') : 'open'; else drag = ax === 'x' ? 'scrub' : dy > 0 ? (P.wide ? 'leave' : 'small') : P.wide ? '' : 'big'; if (drag === 'scrub') { if (isLive() || !total()) { drag = ''; return false; } scrub.begin(now()); } if (drag) cancelAnimationFrame(P.frame); return !!drag; },
    move: (dx, dy) => {
      press.at = 0; // a swipe, not the first of two taps
      if (drag === 'small') { P.p = clamp(1 - dy / (G.y0 - G.y1), 0, 1); place(); }
      else if (drag === 'open') { P.p = clamp(-dy / (G.y0 - G.y1), 0, 1); place(); }
      else if (drag === 'away') { P.dx = dx; place(); strip.style.opacity = 1 - Math.min(.8, Math.abs(dx) / innerWidth); }
      else if (drag === 'scrub') scrub.to(scrub.from + dx / G.w * Math.min(total(), Math.max(90, total() * .5)));
      else if (drag === 'big' && !P.wide) ctl.style.transform = `translate3d(0,${G.y1}px,0) scale(${1 + Math.min(.08, -dy / 900)})`;
    },
    end: (dx, dy, vx, vy) => {
      if (drag === 'small') animate(dy > 110 || vy > .45 ? 0 : 1);
      else if (drag === 'open') animate(-dy > 110 || vy < -.35 ? 1 : 0);
      else if (drag === 'away') { if (Math.abs(dx) > innerWidth * .3 || Math.abs(vx) > .5) closePlayer(); else animate(0); }
      else if (drag === 'drop') { if (dy > 24) closePlayer(); }
      else if (drag === 'scrub') scrub.end();
      else if (drag === 'big') { if (dy < -30) setWide(true); else place(); }
      else if (drag === 'leave') { if (dy > 30) setWide(false); }
    },
    up: (still, x, y, e) => { const was = slow(); if (onButton && still && !drag) return; if (e.cancelable) e.preventDefault(); if (P.p < .98) { if (still && !drag) animate(1); return; } if (still && !was && !press.skipped && !drag) { if (ctl.classList.contains('on')) controls(false); else controls(true, call('getPlayerState') !== 1); } },
  });
  // Two fingers: pinch to fill the screen, double tap for chapters.
  const two = { d: 0, k: 1, at: 0, last: 0 };
  const spread = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  ctl.addEventListener('touchstart', (e) => { if (e.touches.length !== 2) return; if (press.skipped && Date.now() - jump.at < 160) { seek(jump.from); ui.fx.replaceChildren(); } press.at = 0; two.d = spread(e); two.k = 1; two.at = Date.now(); two.x = local(e.touches[0].clientX, e.touches[0].clientY)[0]; }, { passive: true });
  ctl.addEventListener('touchmove', (e) => { if (e.touches.length === 2 && two.d) { two.k = spread(e) / two.d; if (e.cancelable) e.preventDefault(); } }, { passive: false });
  ctl.addEventListener('touchend', (e) => {
    if (!two.d || e.touches.length) return;
    two.d = 0; press.at = 0; if (e.cancelable) e.preventDefault();
    if (P.wide && two.k > 1.12) setFill(true); else if (P.wide && two.k < .88) setFill(false);
    else if (Date.now() - two.at < 300) { if (Date.now() - two.last < 600) { two.last = 0; nextChapter(two.x < G.w / 2 ? -1 : 1); } else two.last = Date.now(); }
  });
  for (const b of ctl.querySelectorAll('button')) { b.addEventListener('click', (e) => { e.stopPropagation(); if (ctl.classList.contains('on') && ctl.classList.contains('live')) controls(true); }); }
  let touched = 0; // a mouse, or a phone that only reports the finished tap
  over.addEventListener('touchstart', () => { touched = Date.now(); }, { passive: true, capture: true });
  ctl.addEventListener('click', (e) => { if (Date.now() - touched < 1000) return; if (P.p < .98) { animate(1); return; } const [x, y] = local(e.clientX, e.clientY); if (!pressed(x, y)) controls(!ctl.classList.contains('on')); });
  follow(strip, { claim: () => true, begin: (ax, dx, dy) => { drag = ax === 'x' ? 'away' : dy < 0 ? 'open' : 'drop'; cancelAnimationFrame(P.frame); geometry(); return true; }, move: (dx, dy) => { if (drag === 'open') { P.p = clamp(-dy / (G.y0 - G.y1), 0, 1); place(); } else if (drag === 'away') { P.dx = dx; place(); strip.style.opacity = 1 - Math.min(.8, Math.abs(dx) / innerWidth); } }, end: (dx, dy, vx, vy) => { if (drag === 'open') animate(-dy > 110 || vy < -.35 ? 1 : 0); else if (drag === 'away') { if (Math.abs(dx) > innerWidth * .3 || Math.abs(vx) > .5) closePlayer(); else animate(0); } else if (dy > 24) closePlayer(); } });
  strip.addEventListener('click', (e) => { if (!e.target.closest('button')) animate(1); });

  // --- the red line ---
  const scrub = {
    on: false, from: 0, at: 0,
    begin(t) { this.on = true; this.from = this.at = t; ctl.classList.add('drag'); clearTimeout(hideTimer); board(); },
    to(t) {
      const d = total(); this.at = clamp(t, 0, d);
      const x = d ? this.at / d : 0, c = chapterAt(this.at), wide = ui.tipPic.offsetWidth || 160, bar = ui.seek.offsetWidth, left = ui.seek.offsetLeft;
      paint(this.at); put(ui.tipTime, time(this.at)); put(ui.tipName, c ? c.title : ''); frameAt(this.at);
      ui.tip.style.transform = `translateX(${clamp(left + bar * x - wide / 2, 8, G.w - wide - 8)}px)`;
    },
    end(cancel) { this.on = false; ctl.classList.remove('drag'); if (!cancel) seek(this.at); if (ctl.classList.contains('on')) controls(true); tick(); },
  };
  const barAt = (x) => { const r = ui.seek.offsetWidth || 1; return clamp((x - ui.seek.offsetLeft) / r, 0, 1) * total(); };
  follow(ui.seek, { own: true, map: local, down: (x) => { if (!total() || isLive()) return; scrub.begin(now()); scrub.to(barAt(x)); }, claim: () => true, begin: () => scrub.on, move: (dx, dy, a) => scrub.to(barAt(a.x + dx)), end: () => {}, off: () => { if (scrub.on) scrub.end(true); }, up: (s, x, y, e) => { if (e.cancelable) e.preventDefault(); if (scrub.on) scrub.end(e.type === 'touchcancel'); } });
  ui.seek.addEventListener('click', (e) => { e.stopPropagation(); if (Date.now() - touched > 1000) seek(barAt(local(e.clientX, e.clientY)[0])); });
  ui.seek.addEventListener('keydown', (e) => { const k = { ArrowLeft: -prefs.step, ArrowRight: prefs.step }[e.key]; if (k) seek(clamp(now() + k, 0, total())); });
  const chapterAt = (t) => { const l = (info || {}).chapters || []; let c = null; for (const x of l) if (x.at <= t + .3) c = x; return c; };
  function nextChapter(side) {
    const l = (info || {}).chapters || []; if (!l.length) { flash('This video has no chapters'); return; }
    const i = l.indexOf(chapterAt(now())), to = side > 0 ? l[i + 1] : now() - l[i].at > 3 ? l[i] : l[i - 1] || l[0];
    if (to) { seek(to.at); flash(to.title); }
  }
  let trackKey = '';
  function paint(t) {
    const d = total(), l = (info || {}).chapters || [], key = `${(cur || {}).id}${l.length}${Math.round(d)}`;
    if (key !== trackKey) { trackKey = key; const list = l.length && d ? l : [{ at: 0 }]; ui.track.replaceChildren(...list.map((c, i) => { const n = el('span', { style: `flex:${Math.max(.001, ((list[i + 1] || { at: d || 1 }).at - c.at))} 0 0` }, el('b'), el('i')); n.a = c.at; n.z = (list[i + 1] || { at: d || 1 }).at; return n; })); }
    const v = vid(); let buf = 0; try { for (let i = 0; i < v.buffered.length; i += 1) if (v.buffered.start(i) <= t + 1) buf = Math.max(buf, v.buffered.end(i)); } catch (e) { /* nothing loaded */ }
    const part = (n, x) => clamp((x - n.a) / ((n.z - n.a) || 1), 0, 1);
    for (const n of ui.track.children) { n.lastChild.style.transform = `scaleX(${isLive() ? 1 : part(n, t)})`; n.firstChild.style.transform = `scaleX(${part(n, buf)})`; }
    const x = d ? clamp(t / d, 0, 1) : 0; ui.knob.style.left = x * 100 + '%'; ui.sLine.style.transform = `scaleX(${x})`; ui.seek.setAttribute('aria-valuetext', time(t));
  }
  // Small pictures from the video while you scrub, from the sheets YouTube makes for its own player.
  let sheets = null;
  function board() {
    if (sheets && sheets.id === cur.id) return;
    sheets = { id: cur.id }; ui.tipPic.style.cssText = 'display:none';
    const spec = (first((call('getPlayerResponse') || {}).storyboards, 'playerStoryboardSpecRenderer') || {}).spec; if (!spec) return;
    const parts = spec.split('|'), l = parts.length - 1, [w, h, count, cols, rows, ms, name, sig] = (parts[l] || '').split('#');
    if (!sig) return;
    Object.assign(sheets, { w: +w, h: +h, count: +count, cols: +cols, rows: +rows, ms: +ms, url: (m) => parts[0].replace('$L', l - 1).replace('$N', name.replace('$M', m)) + '&sigh=' + sig });
  }
  function frameAt(t) {
    const s = sheets; if (!s || !s.url) return;
    const i = Math.min(s.count - 1, Math.floor(s.ms > 0 ? t * 1000 / s.ms : t / (total() || 1) * s.count)), per = s.cols * s.rows, m = Math.floor(i / per), k = i % per, z = (P.wide ? 200 : 160) / s.w;
    ui.tipPic.style.cssText = `width:${s.w * z}px;height:${s.h * z}px;background-size:${s.w * s.cols * z}px ${s.h * s.rows * z}px;background-position:-${(k % s.cols) * s.w * z}px -${Math.floor(k / s.cols) * s.h * z}px;background-image:url("${s.url(m)}")`;
  }

  // --- queue and what comes next ---
  function enqueue(it, soon) {
    if (!cur) { play(it); return; }
    if (!queue) queue = { title: 'Queue', list: [cur], i: 0 };
    queue.list.splice(soon ? queue.i + 1 : queue.list.length, 0, { ...it, start: 0 }); toast(soon ? 'Plays next' : 'Added to queue'); drawQueue(); tick();
  }
  const upNext = () => (queue && queue.list[queue.i + 1]) || null;
  function following(byHand) { // the next video: from the queue, or a suggestion if you asked for one
    const n = upNext();
    if (n) { queue.i += 1; past.push(cur); start({ ...n, start: 0 }); return true; }
    const s = ((info || {}).related || []).find((i) => i.kind === 'video' && !past.some((x) => x.id === i.id) && i.id !== cur.id);
    if (s && (byHand || prefs.autoplay)) { queue = null; past.push(cur); start({ ...s, start: 0 }); return true; }
    if (byHand) toast('No next video'); return false;
  }
  function previous() {
    if (now() > 5 || !past.length) { seek(0); return; }
    const b = past.pop(); if (queue) { const i = queue.list.findIndex((x) => x.id === b.id); if (i >= 0) queue.i = i; else queue = null; }
    start({ ...b, start: 0 });
  }
  function ended() {
    if (over1) return;
    if (cur && !isLive()) { progress(cur, 100); touch1(cur.id); }
    if (sleep === 'end') { sleep = 0; call('pauseVideo'); over1 = true; tick(); return; }
    if (loop) { seek(0); call('playVideo'); return; }
    if ((upNext() || prefs.autoplay) && following()) return;
    call('pauseVideo'); over1 = true; if (P.p > .9) controls(true, true); tick();
  }

  // --- menus of the player ---
  const rateName = (r) => (r === 1 ? 'Normal' : `${r}×`);
  function settings() {
    const q = (call('getAvailableQualityLevels') || []).filter((x) => x !== 'auto'), r = call('getPlaybackRate') || 1;
    sheet('Playback', [
      { title: 'Speed', icon: 'speed', value: rateName(r), run: () => sheet('Speed', [.25, .5, .75, 1, 1.25, 1.5, 1.75, 2].map((x) => ({ title: rateName(x), on: x === r, run: () => { call('setPlaybackRate', x); rate = x; } }))) },
      q.length > 1 && { title: 'Quality', icon: 'quality', value: qName(call('getPlaybackQuality')), run: () => sheet('Quality', [{ title: 'Auto', run: () => call('setPlaybackQualityRange', 'auto', 'auto') }, ...q.map((x) => ({ title: qName(x), on: x === call('getPlaybackQuality'), run: () => { call('setPlaybackQualityRange', x, x); call('setPlaybackQuality', x); } }))]) },
      { title: 'Subtitles', icon: 'cc', run: captions }, tracks().length > 0 && { title: 'Transcript', icon: 'text', run: transcriptPanel }, { title: 'Repeat this video', icon: 'loop', on: loop, run: () => { loop = !loop; toast(loop ? 'Repeat is on' : 'Repeat is off'); } },
      { title: 'Autoplay', icon: 'list', on: prefs.autoplay, run: () => { setPref('autoplay', !prefs.autoplay); toast(prefs.autoplay ? 'Autoplay is on' : 'Autoplay is off'); } },
      { title: 'Sleep timer', icon: 'moon', value: sleepName(), run: pickSleep }, { title: 'iPhone player', icon: 'pip', value: 'Picture in picture, AirPlay', run: () => { const v = vid(); try { (v.webkitEnterFullscreen || v.requestFullscreen).call(v); } catch (e) { toast('Start the video first'); } } },
    ]);
  }
  const qName = (q) => ({ highres: '4320p', hd2880: '2880p', hd2160: '2160p', hd1440: '1440p', hd1080: '1080p', hd720: '720p', large: '480p', medium: '360p', small: '240p', tiny: '144p' }[q] || 'Auto');
  function captions() {
    const l = call('getOption', 'captions', 'tracklist') || [], on = (call('getOption', 'captions', 'track') || {}).languageCode, use = (t) => { call('loadModule', 'captions'); call('setOption', 'captions', 'track', t); setTimeout(tick, 200); };
    if (!l.length) { call('loadModule', 'captions'); if (!captions.again) { captions.again = true; setTimeout(() => { captions(); captions.again = false; }, 700); } else toast('No subtitles for this video'); return; }
    sheet('Subtitles', [{ title: 'Off', on: !on, run: () => use({}) }, ...l.map((t) => ({ title: t.displayName || t.languageName || t.languageCode, on: t.languageCode === on, run: () => use(t) }))]);
  }
  let sleep = 0; const sleepName = () => (sleep === 'end' ? 'End of video' : sleep ? `${Math.max(1, Math.ceil((sleep - Date.now()) / 60000))} min` : 'Off');
  const pickSleep = () => sheet('Sleep timer', [{ title: 'Off', on: !sleep, run: () => { sleep = 0; } }, ...[15, 30, 45, 60].map((m) => ({ title: `${m} minutes`, run: () => { sleep = Date.now() + m * 60000; toast(`Stops in ${m} minutes`); } })), { title: 'End of this video', on: sleep === 'end', run: () => { sleep = 'end'; toast('Stops after this video'); } }]);

  // --- the page below the video ---
  function drawWatch() {
    if (!cur) return;
    const w = info || {}, c = cur, title = w.title || c.title || '', by = w.by || c.by || '', byId = w.byId || c.byId;
    put(ui.sTitle, title); put(ui.sBy, by); put(ui.name, title);
    const likes = el('div', { className: 'pill two' }), like = button('', 'Like', () => vote('LIKE')), no = button('', 'Dislike', () => vote('DISLIKE'), icon('dislike', 20)); likes.append(like, no);
    const show = () => { like.className = w.liked === 'LIKE' ? 'on' : ''; no.className = w.liked === 'DISLIKE' ? 'on' : ''; like.setAttribute('aria-pressed', String(w.liked === 'LIKE')); no.setAttribute('aria-pressed', String(w.liked === 'DISLIKE')); };
    const vote = (v) => { if (mustSignIn() || !info) return; const was = w.liked, to = was === v ? 'INDIFFERENT' : v; w.liked = to; show(); attempt(() => api({ LIKE: 'like/like', DISLIKE: 'like/dislike', INDIFFERENT: 'like/removelike' }[to], { target: { videoId: c.id } }), to === 'LIKE' ? 'Added to Liked videos' : '').then((ok) => { if (!ok) { w.liked = was; show(); } else stale('LL'); }); };
    like.append(icon('like', 20), w.likes || 'Like'); show();
    if (prefs.dislikes || prefs.bars) rating(c.id, true).then((v) => { if (cur !== c || !v) return; w.votes = v; if (prefs.dislikes) no.append(short1(v[1])); const b = prefs.bars && bar1(v); if (b) likes.append(b); });
    const teaser = !prefs.comments || !w.commentToken ? null : button('tease', 'Comments', commentsPanel, el('b', {}, 'Comments'), w.commentCount ? el('em', {}, w.commentCount) : null, w.topComment ? el('p', {}, w.topComment) : null);
    ui.queueBox = el('div'); ui.rel = el('div');
    page.replaceChildren(button('wt', 'Description', aboutPanel, el('h1', {}, title), el('p', {}, dot([w.views || c.views, w.date || c.date]), ' ', el('b', {}, '…more'))),
      el('div', { className: 'own' }, button('', '', () => { if (byId) openChannel(byId, by); }, avatar(w.avatar || c.avatar), el('span', { className: 'nm' }, by, w.subs ? el('small', {}, w.subs) : null)), info && byId ? subscribeButton(byId, by, w.subscribed, true) : ''),
      el('div', { className: 'acts' }, likes, button('pill', '', () => share(c.id), icon('share', 20), 'Share'), button('pill', '', () => saveTo(c), icon('save', 20), 'Save')),
      ui.queueBox, ...(teaser ? [teaser] : []), ui.rel);
    drawQueue();
    if (!info) ui.rel.append(...(prefs.related ? waitCards() : []));
    else if (w.error) ui.rel.append(note('', w.error, button('pill', '', loadWatch, 'Try again')));
    else if (prefs.related) { ui.rel.append(...draw(w.related, true)); if (w.relatedNext) { const more = button('pill wide', '', async () => { more.replaceWith(ring()); const spin = ui.rel.lastChild; try { const r = read(await api('next', { continuation: w.relatedNext })); w.related.push(...r.list); w.relatedNext = null; if (info === w) spin.replaceWith(...draw(r.list, true)); } catch (e) { spin.remove(); toast('Could not load more'); } }, 'Show more'); ui.rel.append(more); } }
  }
  function drawQueue() {
    if (!ui.queueBox) return;
    const n = upNext(); ui.queueBox.replaceChildren(...(queue && queue.list.length > 1 ? [button('', 'Queue', queuePanel, el('span', {}, el('b', {}, n ? `Next: ${n.title}` : 'End of the list'), el('small', {}, `${queue.title} · ${queue.i + 1} of ${queue.list.length}`)), icon('down'))] : []));
    if (ui.queueBox.firstChild) ui.queueBox.firstChild.id = 'queue';
  }
  async function loadWatch() {
    const mine = watchTurn += 1, c = cur; page.scrollTop = 0;
    let w;
    try { w = readWatch(await api('next', { videoId: c.id, contentCheckOk: true, racyCheckOk: true })); } catch (e) { w = { error: e.message, related: [], chapters: [], liked: 'INDIFFERENT' }; }
    if (mine !== watchTurn || cur !== c) return;
    info = w; Object.assign(cur, { title: w.title || c.title, by: w.by || c.by, byId: w.byId || c.byId, avatar: w.avatar || c.avatar });
    const y = page.scrollTop; drawWatch(); page.scrollTop = y; lockScreen(); tick();
  }
  // Panels cover the page, never the video.
  let panel = null;
  let followText = null;
  function closePanel() { followText = null; if (!panel) return; const p = panel; panel = null; p.classList.remove('open'); p.style.transform = ''; setTimeout(() => p.remove(), 280); }
  function openPanel(title, extra, ...kids) {
    closePanel();
    const body = el('section', {}, kids), head = el('header', {}, el('h2', {}, title, extra ? el('em', {}, extra) : null), iconButton('close', 'Close', closePanel)), p = el('div', { className: 'panel', role: 'dialog', 'aria-label': title, style: `top:${safe.t + G.h}px` }, head, body);
    const never = { scrollTop: 0 }; pullDown(head, p, never, () => { if (panel === p) closePanel(); }); pullDown(body, p, body, () => { if (panel === p) closePanel(); });
    watch.append(p); p.offsetHeight; p.classList.add('open'); panel = p; // eslint-disable-line no-unused-expressions
    return body;
  }
  function aboutPanel() {
    if (!info) return;
    const w = info, stat = (a, b) => (a ? el('div', {}, el('b', {}, a), el('span', {}, b)) : null), views = (w.views.match(/^[\d.,]+(?:[\s\u00a0](?!v)[A-Za-z]{1,4}(?=\s))?[KMB]?/) || [''])[0];
    openPanel('Description', '', el('div', { className: 'about2' }, w.title), el('div', { className: 'stats' }, stat(w.likes, 'Likes'), prefs.dislikes && w.votes ? stat(short1(w.votes[1]), 'Dislikes') : null, stat(views, 'Views'), stat(w.date, 'Published')), prefs.dislikes && share1(w.votes) !== null && w.votes ? el('p', { className: 'mm', style: 'display:block;text-align:center;margin:-8px 16px 12px' }, `${percent(share1(w.votes))} liked it, estimate by `, el('a', { className: 'a', href: 'https://returnyoutubedislike.com/', target: '_blank', rel: 'noopener noreferrer' }, 'Return YouTube Dislike')) : null, tracks().length ? button('pill wide', '', transcriptPanel, icon('text', 20), 'Transcript') : null, el('div', { className: 'about' }, w.about ? rich(w.about) : 'No description.'), w.chapters.length ? [el('h2', { className: 'hd' }, 'Chapters'), chapterRows()] : null);
  }
  // What is said, line by line. Tap a line to go there.
  async function transcriptPanel(pick1) {
    const all = tracks(), mineLang = (cfg('HL') || 'en').slice(0, 2), t = (pick1 && pick1.lang && pick1) || all.find((x) => x.lang.slice(0, 2) === mineLang && !x.kind) || all.find((x) => x.kind) && all.find((x) => !x.kind && x.lang === all.find((y) => y.kind).lang) || all.find((x) => !x.kind) || all[0], c = cur;
    if (!t) { toast('No transcript for this video'); return; }
    const b = openPanel('Transcript', ''), p = panel, input = el('input', { type: 'search', placeholder: 'Search in the video', 'aria-label': 'Search in the video', autocomplete: 'off', spellcheck: false }), rows = el('div', {}, ring());
    b.append(el('div', { className: 'trh' }, el('div', { className: 'find' }, input), all.length > 1 ? button('pill', 'Language', () => sheet('Language', all.map((x) => ({ title: x.name, on: x.lang === t.lang && x.kind === t.kind, run: () => transcriptPanel(x) }))), t.lang.toUpperCase(), icon('down', 14)) : null), rows);
    let l; try { l = await transcript(t); } catch (e) { if (panel === p) rows.replaceChildren(note('Could not load the transcript', e.message, button('pill', '', () => transcriptPanel(t), 'Try again'))); return; }
    if (panel !== p || cur !== c) return;
    if (!l.length) { rows.replaceChildren(note('', 'The transcript is empty.')); return; }
    const nodes = l.map((x) => button('tr', '', () => { seek(x.at); call('playVideo'); touched = 0; }, el('small', {}, time(x.at)), el('span', {}, x.text)));
    let touched = 0, on = -1; rows.replaceChildren(...nodes);
    const none = el('p', { className: 'mm', style: 'padding:16px' }, 'Not said in this video.');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase(); let n = 0; none.remove();
      l.forEach((x, i) => { const at = q ? x.text.toLowerCase().indexOf(q) : -1; nodes[i].hidden = !!q && at < 0; if (!nodes[i].hidden) n += 1; nodes[i].lastChild.replaceChildren(...(at < 0 ? [x.text] : [x.text.slice(0, at), el('mark', {}, x.text.slice(at, at + q.length)), x.text.slice(at + q.length)])); });
      if (!n) rows.append(none); b.scrollTop = 0; if (!q) { on = -1; touched = 0; }
    });
    b.addEventListener('touchstart', () => { touched = Date.now(); }, { passive: true });
    followText = (at) => { // keeps the line that is being said in view, unless you are reading elsewhere
      let i = l.length - 1; while (i > 0 && l[i].at > at + .2) i -= 1;
      if (i === on) return; if (nodes[on]) nodes[on].classList.remove('on'); on = i; nodes[i].classList.add('on');
      if (!input.value && Date.now() - touched > 5000) b.scrollTop = nodes[i].offsetTop - b.offsetTop - b.clientHeight / 3;
    };
    followText(now());
  }
  const chapterRows = () => { const c = chapterAt(now()); return info.chapters.map((x) => button('ch' + (x === c ? ' on' : ''), '', () => { seek(x.at); call('playVideo'); }, pic(x.thumb), el('span', { className: 'tx' }, el('span', { className: 'tt' }, x.title), el('small', {}, time(x.at))))); };
  function chaptersPanel() { if (info && info.chapters.length) { const b = openPanel('Chapters', '', chapterRows()), on = b.querySelector('.on'); if (on) b.scrollTop = on.offsetTop - b.offsetTop - 60; } }
  function queuePanel() {
    const q = queue, b = openPanel(q.title, `${q.i + 1} of ${q.list.length}`); let first1 = null;
    b.append(...q.list.map((it) => { const n = row(it, { queue: () => q, end: (x, node) => iconButton('close', `Remove ${it.title}`, () => { const i = q.list.indexOf(it); if (i === q.i) { toast('This one is playing'); return; } q.list.splice(i, 1); if (i < q.i) q.i -= 1; node.remove(); drawQueue(); }, 'dots', 18) }, 'small'); if (q.list[q.i] === it) { n.classList.add('on'); first1 = n; } return n; }));
    if (first1) b.scrollTop = first1.offsetTop - b.offsetTop - 60;
  }
  function comment(c, reply) {
    const words = el('p', { className: 'long' }, rich(c.body)), n = el('div', { className: 'cm' + (reply ? ' re' : '') }, button('face', c.by, () => { if (c.byId) openChannel(c.byId, c.by); }, c.avatar ? pic(c.avatar) : null), el('div', { className: 'tx' }, el('p', { className: 'hw' + (c.owner ? ' owner' : '') }, c.pinned ? 'Pinned · ' : '', el('b', {}, c.by), ' ', c.date), words, c.likes && c.likes !== '0' ? el('div', { className: 'ft' }, icon('like', 14), c.likes) : null));
    words.addEventListener('click', (e) => { if (!e.target.closest('.a')) words.classList.remove('long'); });
    if (c.more) { const b = button('rp', '', async () => { b.replaceChildren('Loading'); try { const r = readComments(await api('next', { continuation: c.more })); c.more = r.next; n.after(...r.list.map((x) => comment(x, true))); b.remove(); } catch (e) { b.replaceChildren('Try again'); } }, c.replies > 1 ? `${c.replies} replies` : 'Replies'); n.lastChild.append(b); }
    return n;
  }
  async function commentsPanel() {
    const w = info, b = openPanel('Comments', w.commentCount); let token = w.commentToken, busy = false;
    const more = async () => {
      if (busy || !token) return; busy = true; const spin = ring(); b.append(spin);
      try { const r = readComments(await api('next', { continuation: token })); token = r.next; spin.replaceWith(...r.list.map((c) => comment(c))); if (!b.children.length) b.append(note('', 'No comments.')); } catch (e) { token = null; spin.replaceWith(note('', 'Could not load the comments.')); }
      busy = false; if (token && b.scrollHeight < b.clientHeight + 600) more();
    };
    b.addEventListener('scroll', () => { if (b.scrollTop + b.clientHeight > b.scrollHeight - 700) more(); }, { passive: true });
    more();
  }

  // --- keeping everything in step ---
  function lockScreen() {
    const m = navigator.mediaSession; if (!m || !cur || !window.MediaMetadata) return;
    try { m.metadata = new MediaMetadata({ title: cur.title || '', artist: cur.by || '', artwork: [{ src: `https://i.ytimg.com/vi/${cur.id}/hqdefault.jpg`, sizes: '480x360', type: 'image/jpeg' }] }); m.setActionHandler('nexttrack', upNext() ? () => following(true) : null); if (queue) m.setActionHandler('previoustrack', () => previous()); } catch (e) { /* not on this phone */ }
  }
  let lastRatio = 0;
  function tick() {
    if (P.mode === 'none' || !cur) return;
    const st = call('getPlayerState'), on = st === 1 || st === 3, t = now(), d = total(), v = vid(), id = (call('getVideoData') || {}).video_id;
    const mine = !id || id === cur.id;
    if (!mine && Date.now() - asked > 4000 && !retried) { retried = true; call('loadVideoById', { videoId: cur.id, startSeconds: cur.start || 0 }); } // the page underneath had other plans
    const face1 = over1 ? 'replay' : on ? 'pause' : 'play';
    putIcon(ui.play, face1, { replay: 'Watch again', pause: 'Pause', play: 'Play' }[face1], 36, face1 !== 'replay'); putIcon(ui.sPlay, face1, { replay: 'Watch again', pause: 'Pause', play: 'Play' }[face1], 28, face1 !== 'replay');
    ctl.classList.toggle('busy', !over1 && (st === 3 || (st === -1 && Date.now() - asked < 6000)));
    ui.prev.style.visibility = past.length ? '' : 'hidden'; ui.next.style.visibility = upNext() || prefs.autoplay ? '' : 'hidden';
    ui.cc.style.color = (call('getOption', 'captions', 'track') || {}).languageCode ? '#fff' : 'rgba(255,255,255,.75)';
    const live = isLive(); put(ui.time, live ? 'LIVE' : time(scrub.on ? scrub.at : t)); put(ui.all, live ? '' : time(d));
    const c = chapterAt(t); ui.chapter.hidden = !c; if (c) put(ui.chapter, `• ${c.title} ›`);
    if (!scrub.on) paint(mine ? t : 0); if (followText && mine && !scrub.on) followText(t); if (mine) noted();
    const r = Math.round(ratio() * 100); if (r !== lastRatio) { lastRatio = r; geometry(); place(); }
    // Messages: a video that will not play, or sound without a picture.
    const why = (call('getPlayerResponse') || {}).playabilityStatus || {}, bad = mine && why.status && why.status !== 'OK' && st !== 1, silent = mine && v && v.readyState > 1 && !v.videoWidth, key = bad ? why.reason || why.status : silent ? 'Audio only' : '';
    if (ui.msg.dataset.k !== key + cur.id) {
      ui.msg.dataset.k = key + cur.id; ui.msg.className = key ? 'on' : ''; ui.msg.style.backgroundImage = silent && !bad ? `url("https://i.ytimg.com/vi/${cur.id}/hqdefault.jpg")` : '';
      ui.msg.replaceChildren(...(key ? [el('span', {}, key), ...(bad ? [button('pill', '', () => original(true, `/watch?v=${cur.id}`), 'Open YouTube’s own page')] : [])] : []));
    }
    // An advert that got through: give the touches to YouTube, so its own buttons work.
    const ad = !!(mp() && mp().classList.contains('ad-showing')); html.toggleAttribute('data-my-youtube-ad', ad); ctl.style.pointerEvents = ad && P.p > .98 ? 'none' : ''; ui.seek.style.visibility = ad ? 'hidden' : '';
    if (sleep && sleep !== 'end' && Date.now() > sleep) { sleep = 0; call('pauseVideo'); }
  }
  // Stop just before the end, so that YouTube's end screen and its own autoplay never start.
  let notedAt = 0;
  function noted() { const t = now(), d = total(); if (!cur || !playing() || isLive() || d < 1 || t < 1 || Math.abs(t - notedAt) < 5 || (mp() && mp().classList.contains('ad-showing')) || (call('getVideoData') || {}).video_id !== cur.id) return; notedAt = t; progress(cur, Math.min(100, t / d * 100)); }
  function nearEnd() { noted(); if (!cur || over1 || loop === null) return; const v = vid(), d = total(); if (!v || v.paused || isLive() || d < 3 || (mp() && mp().classList.contains('ad-showing'))) return; const id = (call('getVideoData') || {}).video_id; if (id === cur.id && d - now() < .45) ended(); }

  // ---------- YouTube's own page ----------
  const back = button('', '', () => original(false), 'My YouTube'); back.id = 'home0'; back.hidden = true;
  function original(on, path) {
    if (on && P.mode === 'on') closePlayer();
    if (on && path) { store.set('plain', Date.now()); location.href = path; return; }
    host.style.display = on ? 'none' : ''; back.hidden = !on; html.toggleAttribute('data-my-youtube-on', !on);
    if (!on && !shown) go();
  }

  // ---------- start ----------
  function boot() {
    for (const h of [[host, base], [host2, over]]) { const s = el('style'); s.textContent = CSS; h[0].attachShadow({ mode: 'open' }).append(s, h[1]); }
    const under = el('style'); under.textContent = UNDER; (document.head || html).append(under);
    for (const [name, label] of TABS) { const b = button('', '', () => openTab(name)); b.dataset.name = name; b.dataset.label = label; nav.append(b); }
    base.append(view, strip, watch, nav, probe); over.append(ctl, back);
    // Keep taps and typing away from the page underneath.
    for (const h of [host, host2]) ['click', 'keydown', 'keyup', 'keypress', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup'].forEach((n) => h.addEventListener(n, (e) => e.stopPropagation(), { passive: true }));
    html.setAttribute('data-my-youtube-on', ''); html.append(host, host2);
    const meta = () => { const m = document.querySelector('meta[name=viewport]'); if (m && !/viewport-fit/.test(m.content)) m.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'; };
    meta(); document.addEventListener('DOMContentLoaded', () => { meta(); measure(); });
    measure();
    const turned = () => { measure(); if (P.mode === 'none') return; const land = innerWidth > innerHeight && innerHeight < 500; if (land && !P.wide && P.p > .5) { P.auto = true; setWide(true); } else if (!land && P.wide && P.auto) { P.auto = false; setWide(false); } else settle(); };
    addEventListener('resize', () => { turned(); setTimeout(turned, 300); });
    document.addEventListener('timeupdate', () => { nearEnd(); if (sleep && sleep !== 'end' && Date.now() > sleep) tick(); }, true); // still fires while playing in the background
    document.addEventListener('ended', () => { if (cur && !over1) ended(); }, true);
    setInterval(() => { if (!document.hidden) tick(); }, 250);
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); tick(); }); addEventListener('pagehide', saveNow);
    const here = new URL(location.href), id = here.pathname === '/watch' ? here.searchParams.get('v') : '', kept = store.get('open', null), plain = Date.now() - store.get('plain', 0) < 15000;
    if (plain && id) { original(true); return; }
    go();
    if (id) opened(id, kept && kept.it && kept.it.id === id && Date.now() - kept.at < 60000 ? kept : null, parseInt(here.searchParams.get('t'), 10) || 0);
  }
  // Arrived on a watch page, from a link or because the player had to be fetched: take over once it is there.
  async function opened(id, kept, t) {
    cur = kept ? kept.it : { id, title: '', start: t }; queue = kept ? kept.queue : null; asked = Date.now() + 8000; store.set('open', null);
    for (let i = 0; i < 200 && !(mp() && mp().loadVideoById && box()); i += 1) await wait(50);
    if (!mp()) { cur = null; toast('YouTube’s player did not load. Try again.'); return; }
    showPlayer();
    await wait(600); if (cur && cur.id === id && (call('getVideoData') || {}).video_id !== id) call('loadVideoById', { videoId: id, startSeconds: t }); else if (cur && cur.id === id && call('getPlayerState') !== 1) call('playVideo');
    call('setPlaybackRate', prefs.speed);
  }
  boot();
}

// ---------- getting into the page ----------
// Some apps run scripts walled off from the page's own variables. Then nothing above can reach
// YouTube's data or player, so the script adds itself to the page as an ordinary script.
(function () {
  if (location.hostname !== 'm.youtube.com' || window.top !== window || /^\/(signin|embed)/.test(location.pathname)) return;
  const t0 = Date.now();
  function inject() {
    const known = document.querySelector('script[nonce]');
    if (!known) return false;
    const s = document.createElement('script');
    s.nonce = known.nonce || known.getAttribute('nonce');
    let code = `(${myYouTube})()`;
    try { if (window.trustedTypes) code = window.trustedTypes.createPolicy('my-youtube-' + Date.now(), { createScript: (x) => x }).createScript(code); } catch (e) { /* try without */ }
    try { s.textContent = code; document.documentElement.append(s); s.remove(); } catch (e) { return false; }
    return document.documentElement.hasAttribute('data-my-youtube');
  }
  (function start() {
    const root = document.documentElement;
    if (root && root.hasAttribute('data-my-youtube')) return;
    if (root && (window.ytcfg || inject() || Date.now() - t0 > 8000)) myYouTube(); // does nothing if inject() worked
    else setTimeout(start, 50);
  })();
})();
