/* The commentator booth's rules, with no page and no database in them, so they
   can be tested: node studio/test-booth.js. Plan: docs/commentator-booth-plan.md
   in the VGA Systems repo.

   Used by BOTH booth.html (the commentator's page) and booth-table.html (the
   OBS screen). The seat rule lives here once on purpose: if the page and the
   screen disagreed about who won a seat, a commentator would be told "you're
   sitting" while the stream showed somebody else. */
(function(root){
  // The seats, in the order they sit left to right (B6). Adding a fourth is one
  // line here and one position in booth-table.html.
  const SEATS = [
    { key: 'pbp',    label: 'PLAY-BY-PLAY' },
    { key: 'colour', label: 'COLOUR' },
    { key: 'guest',  label: 'GUEST' },
  ]
  const isSeat = k => SEATS.some(s => s.key === k)

  // The skin shelf (B9). Each pose is two frames, mouth shut and mouth open
  // (p1.png, p1-open.png …), cropped to ONE box so the body never moves.
  //   poses — how many it has (1–4); the picker offers only those
  //   fit   — where it stands on the 1920×1080 table: its height and top, in
  //           pixels. Every skin is cropped differently, so this is per skin;
  //           tune it by eye with booth-table.html?demo=1.
  // A key that is not here draws as a silhouette.
  const SKINS = [
    { key: 'HPCS',      label: '1HP',       dir: 'assets/hosts/HPCS/',          poses: 4, fit: { h: 1010, y: 250 } },
    { key: 'LAZYGAMER', label: 'LAZYGAMER', dir: 'assets/booth/skins/LAZYGAMER/', poses: 1, fit: { h: 800,  y: 280 } },
    { key: 'BLURAY',    label: 'BLURAY',    dir: 'assets/booth/skins/BLURAY/',    poses: 1, fit: { h: 560,  y: 230 } },   // a big head: kept above the desk, or the desk eats the mouth
    { key: 'KAZEKAGE',  label: 'KAZEKAGE',  dir: 'assets/booth/skins/KAZEKAGE/',  poses: 1, fit: { h: 820,  y: 260 } },
    { key: 'BINGLING',  label: 'BING LING', dir: 'assets/booth/skins/BINGLING/',  poses: 1, fit: { h: 620,  y: 190 } },   // a bust: it ends at the chest, so its bottom edge sits behind the desk
    { key: 'JAYBOCKA',  label: 'JAYBOCKA',  dir: 'assets/booth/skins/JAYBOCKA/',  poses: 1, fit: { h: 782,  y: 213 } },   // the three fighters' own TOTF2 photos, cut at the waistband
    { key: 'CUBE',      label: 'CUBE',      dir: 'assets/booth/skins/CUBE/',      poses: 1, fit: { h: 776,  y: 260 } },
    { key: 'BOILEDONE', label: 'BOILED ONE', dir: 'assets/booth/skins/BOILEDONE/', poses: 1, fit: { h: 725,  y: 254 } },
  ]
  const skinOf = k => SKINS.find(s => s.key === k) || null
  // the pose actually drawn: never one the skin does not have
  const poseFor = (skin, pose) => { const s = skinOf(skin); return s ? Math.min(s.poses, Math.max(1, pose | 0 || 1)) : 1 }

  /* Where a person's middle is drawn. `home` is the chair's spot in this frame,
     `chair` its spot on the full table: the two differ only on a one-seat source
     (?seat=), which centres its chair and moves with it. */
  function across(set, home, chair){
    return set.pos === null || set.pos === undefined ? home + set.x : home + set.pos - chair
  }

  /* The commentator's settings (B10), with the range each one may take. Saved
     in the browser, so anything read back is clamped here: a value from an
     older page, or typed into devtools, can never put a strange number on air. */
  const SETTINGS = {
    skin:   { def: null },
    pose:   { def: 1,   min: 1,  max: 4 },
    at:     { def: 12,  min: 2,  max: 60 },     // the mic level the mouth opens at (the meter's 0–60 scale, as C16)
    hold:   { def: 160, min: 60, max: 600 },    // ms the mouth stays open after the last loud moment
    smooth: { def: 30,  min: 0,  max: 90 },     // % of the last level kept: higher = steadier, slower
    bob:    { def: 4,   min: 0,  max: 10 },     // idle breathing, 0 = still
    lean:   { def: 4,   min: 0,  max: 10 },     // lean while talking, 0 = upright
    // where they stand, dragged by the commentator on the picture (Castle,
    // 2026-12-12: anywhere, not only round their chair). Pixels on the 1920×1080
    // table; size in %. `pos` is a place on the TABLE, never a distance from a
    // chair: Sit down hands out whichever chair is free, so a distance would put
    // the same person somewhere else every night. null = their chair's own spot.
    pos:    { def: null, min: 0,   max: 1920 }, // how far across, their middle
    up:     { def: 0,   min: -700, max: 700 },  // + higher, − lower
    x:      { def: 0,   min: -200, max: 200 },  // the old nudge from the chair: still read, only while pos is null
    size:   { def: 100, min: 30,   max: 250 },
  }
  function settings(raw){
    const out = {}
    for(const [k, r] of Object.entries(SETTINGS)){
      const v = raw ? raw[k] : undefined
      if(k === 'skin'){ out.skin = skinOf(v) ? v : null; continue }
      const n = Math.round(Number(v))
      out[k] = Number.isFinite(n) && v !== null && v !== '' ? Math.min(r.max, Math.max(r.min, n)) : r.def
    }
    return out
  }

  /* THE MOUTH, one audio block at a time (B10). No page, no clock of its own:
     the caller hands it the block's level (0–60) and the time, and it says
     whether the mouth is open and whether to send.
       · smoothing: the level is averaged with the last one, so one click does
         not flap the mouth
       · hold: once loud, the mouth stays open `hold` ms, so it does not shut
         between syllables
       · sending: on a change (never closer than 100ms), then AGAIN every 200ms
         while open and every 1.5s while shut. The table shuts any mouth it has
         not heard about for 700ms, so a lost "shut" can never leave somebody
         talking — and an open mouth is re-sent well inside that window. */
  const MOUTH = { minGap: 100, openEvery: 200, shutEvery: 1500, tableTimeout: 700 }
  function mouthStep(st, level, now, cfg){
    const s = st || { level: 0, loudAt: -1e9, open: false, sentAt: -1e9 }
    const c = settings(cfg)
    const lv = s.level * (c.smooth / 100) + level * (1 - c.smooth / 100)
    const loudAt = lv >= c.at ? now : s.loudAt
    const want = now - loudAt < c.hold
    let open = s.open, send = false
    if(want !== s.open && now - s.sentAt >= MOUTH.minGap){ open = want; send = true }
    else if(now - s.sentAt >= (s.open ? MOUTH.openEvery : MOUTH.shutEvery)) send = true
    return { level: lv, loudAt, open, sentAt: send ? now : s.sentAt, send }
  }

  /* Who sits where, from everybody present (presence states).
     · One person with two tabs open counts once: their NEWEST state.
     · Two people on one seat: the EARLIER `since` wins; a tie goes to the lower
       id, so every page that runs this gets the same answer.
     · A state with no seat, or a seat that does not exist, sits nowhere. */
  function seating(list){
    const best = {}
    for(const p of list || []){
      if(!p || !p.id) continue
      if(!best[p.id] || (p.since || 0) > (best[p.id].since || 0)) best[p.id] = p
    }
    const out = {}
    for(const p of Object.values(best)){
      if(!isSeat(p.seat)) continue
      const cur = out[p.seat]
      if(!cur || (p.since || 0) < (cur.since || 0) ||
         ((p.since || 0) === (cur.since || 0) && String(p.id) < String(cur.id))) out[p.seat] = p
    }
    return out
  }

  /* The table screen's two memory rules, so the stream never shows an empty
     chair that is not empty:
       · HOLD: somebody who drops out of presence keeps their seat `HOLD` ms.
         A network blip (theirs or the stream PC's), or the empty list that can
         arrive first on joining, would otherwise send everyone off and back on.
         Somebody else in that seat, or the same person in another, wins at once.
       · REMEMBER: the last table is kept in the browser, so a source OBS has
         just reloaded draws it at once instead of waiting to be told. */
  const HOLD = 2500, REMEMBER = 2 * 60 * 60 * 1000
  function holdSeats(prev, next, gone, now){
    const out = { ...next }, stillGone = {}
    const here = new Set(Object.values(next || {}).map(p => p.id))
    for(const [seat, p] of Object.entries(prev || {})){
      if(out[seat] || here.has(p.id)) continue
      const at = (gone || {})[p.id] ?? now
      if(now - at >= HOLD) continue
      out[seat] = p; stillGone[p.id] = at
    }
    return { sitting: out, gone: stillGone }
  }
  function remembered(raw, now){
    try {
      const m = JSON.parse(raw)
      if(!m || !m.sitting || !(now - m.at >= 0 && now - m.at < REMEMBER)) return {}
      return seating(Object.values(m.sitting))
    } catch { return {} }
  }

  /* What the commentator's page shows for each seat.
     me      — app_booth_me()'s answer
     sitting — seating() of everybody present
     returns one row per seat: { key, label, who, state, action }
       state: 'mine' (you are in it) · 'taken' · 'free' · 'closed' (you may not sit)
       action: the button's words, or null for no button */
  function seatRows(me, sitting){
    const mayIn = !!(me && me.may_sit)
    const mine = me && Object.values(sitting || {}).find(p => p.id === me.id)
    return SEATS.map(s => {
      const p = (sitting || {})[s.key]
      if(p && me && p.id === me.id) return { key: s.key, label: s.label, who: p.name || '', state: 'mine', action: 'Stand up' }
      if(p) return { key: s.key, label: s.label, who: p.name || '', state: 'taken', action: null }
      if(!mayIn) return { key: s.key, label: s.label, who: '', state: 'closed', action: null }
      return { key: s.key, label: s.label, who: '', state: 'free', action: mine ? 'Move here' : 'Sit here' }
    })
  }

  /* The spot "Sit down" takes: the first free one, left to right (B6). A
     commentator never picks a spot; the seats are only places on the table.
     null when the table is full. */
  function freeSeat(sitting){
    const s = SEATS.find(x => !(sitting || {})[x.key])
    return s ? s.key : null
  }

  /* Why a person cannot sit, in words (B5). null when they can. */
  function whyNot(me){
    if(!me || !me.signed_in) return 'Sign in with Discord to take a seat.'
    if(me.may_sit) return null
    return "You're not booked on commentary for a show tonight, so you can watch the table but not sit at it. " +
           'If you should be, ask your Commentary lead to book you.'
  }

  /* A seat I asked for went to somebody else: what the page says (B6). */
  function lostSeat(seatKey, winner){
    const s = SEATS.find(x => x.key === seatKey)
    const where = s ? s.label.toLowerCase() : 'that seat'
    return (winner && winner.name ? winner.name : 'Somebody') + ' sat in ' + where + ' a moment before you. Pick another seat.'
  }

  const api = { SEATS, across, freeSeat, SKINS, skinOf, poseFor, SETTINGS, settings, MOUTH, mouthStep, seating, HOLD, REMEMBER, holdSeats, remembered, seatRows, whyNot, lostSeat }
  if(typeof module !== 'undefined' && module.exports) module.exports = api
  else root.BoothCore = api
})(typeof window !== 'undefined' ? window : globalThis)
