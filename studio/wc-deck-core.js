/* WINTER CUP 2 ON THE DECK — the rules of a cup match, with no page and no database in them.
   3v3, first to 3 (best of 5). Bouts 1-3: each of the three fights once. After bout 3 everybody
   is free again, and in bouts 4-5 a fighter goes at most once more. A sudden-death match is one bout.
   The state is the list of bouts already scored; the score, the bout number and who is spent are
   all read off it, so Undo is taking the last one away.
   Tests: node studio/test-wc-deck.js */
;(function(root, make){ const m = make(); if(typeof module === 'object' && module.exports) module.exports = m; else root.WCCORE = m })
(typeof self !== 'undefined' ? self : this, function(){
  // the same colours the WC Tracker uses (bot/src/lib/wc-tracker-core.js)
  const COLORS = { uba:'#C9A6FF', rsvr:'#F08CFF', vbma:'#FF7A85', cca:'#7CE38B', vcl:'#8DE6FF', bsc:'#FFA24D', influencer:'#FFD76A', gfl:'#5FE3C4' }
  const fresh = () => ({ bouts:[], pickA:null, pickB:null, armed:null, first:null })
  const short = n => String(n || 'TBD').replace(/\s+team$/i, '').toUpperCase()
  const need = m => m.sudden ? 1 : 3
  const total = m => m.sudden ? 1 : 5
  const score = s => ({ a:s.bouts.filter(b => b.w==='a').length, b:s.bouts.filter(b => b.w==='b').length })
  const won = (m, s) => { const c = score(s); return c.a >= need(m) ? 'a' : c.b >= need(m) ? 'b' : null }
  const boutNo = (m, s) => Math.min(total(m), s.bouts.length + (won(m, s) ? 0 : 1))
  // spent in this half of the match: picks reset after bout 3
  const used = (s, side) => (s.bouts.length >= 3 ? s.bouts.slice(3) : s.bouts).map(b => b[side]).filter(Boolean)
  const pick = (m, s, side, name) => {
    if(won(m, s) || used(s, side).includes(name)) return s
    const k = side==='a' ? 'pickA' : 'pickB'
    return { ...s, [k]: s[k]===name ? null : name }
  }
  const canArm = (m, s) => !won(m, s) && !!s.pickA && !!s.pickB
  const arm = (m, s) => canArm(m, s) ? { ...s, armed:{ a:s.pickA, b:s.pickB } } : s
  // names are on the bout only when one was armed; a match with no lineup out can still be scored
  const win = (m, s, side) => won(m, s) ? s
    : { bouts:[...s.bouts, { a:s.armed ? s.armed.a : null, b:s.armed ? s.armed.b : null, w:side }], pickA:null, pickB:null, armed:null, first:s.first||null }
  // Undo puts the bout back as it stood: the same two, armed
  const undo = s => { if(!s.bouts.length) return s
    const last = s.bouts[s.bouts.length-1], two = last.a && last.b ? { a:last.a, b:last.b } : null
    return { bouts:s.bouts.slice(0, -1), pickA:last.a, pickB:last.b, armed:two, first:s.first||null } }
  // WHO PICKS FIRST. The coin toss settles bout 1, then it swaps every bout. s.first is always the bout 1 answer,
  // so Undo and a refresh keep the order; saying it in a later bout works back to it.
  const other = k => k==='a' ? 'b' : 'a'
  const firstNow = s => s.first ? (s.bouts.length % 2 ? other(s.first) : s.first) : null
  const setFirst = (s, side) => ({ ...s, first: firstNow(s)===side ? null : s.bouts.length % 2 ? other(side) : side })
  // whose pick it is right now; null when nobody has said who is first, both are in, or the match is over
  const turn = (m, s) => { const f = firstNow(s), p = k => k==='a' ? s.pickA : s.pickB
    return !f || won(m, s) ? null : !p(f) ? f : !p(other(f)) ? other(f) : null }
  // The battleroom draws three boxes a side: the starters. A backup who is picked (or has fought in
  // this half) takes the last box whose starter is not in use, so whoever is boxing is always on it.
  const boxes = (st, side, starters) => { const u = used(st, side), p = side==='a' ? st.pickA : st.pickB
    const names = starters.slice(0, 3), busy = [...u, p].filter(Boolean)
    for(const n of busy) if(!names.includes(n)){ let i = names.length < 3 ? names.length : -1
      if(i < 0) for(let k = names.length-1; k >= 0; k--) if(!busy.includes(names[k])){ i = k; break }
      if(i >= 0) names[i] = n }
    const at = p ? names.indexOf(p) : -1
    return { names:[0,1,2].map(i => names[i] || ''), pick: at < 0 ? null : at, used:u.map(n => names.indexOf(n)).filter(i => i >= 0) } }
  // what every command carries while a cup match is loaded: all the clock's team tabs need
  const stamp = (m, s) => { const c = score(s), w = won(m, s), A = short(m.team_a_name), B = short(m.team_b_name)
    return { a:A, b:B, ca:COLORS[m.team_a] || '#FFFFFF', cb:COLORS[m.team_b] || '#FFFFFF', sa:c.a, sb:c.b, need:need(m), won:w,
      tag:String(m.label || '').toUpperCase(),
      line: w ? `${w==='a' ? A : B} WIN ${Math.max(c.a, c.b)}\u2013${Math.min(c.a, c.b)}` : m.sudden ? 'ONE BOUT DECIDES IT' : `BOUT ${boutNo(m, s)} OF 5` } }
  // THE BRACKET SCREEN. wc_result() moves a winner and a loser into their next match the moment a
  // result is entered, so this only reads rows: a side with a team shows it, an empty one says who fills it.
  const TAG = { A1:'OPENER 1', A2:'OPENER 2', B1:'OPENER 1', B2:'OPENER 2', AW:'WINNERS', BW:'WINNERS', AL:'LOSERS', BL:'LOSERS',
    ASD:'SUDDEN DEATH', BSD:'SUDDEN DEATH', SF1:'SEMI-FINAL 1', SF2:'SEMI-FINAL 2', F3:'3RD PLACE', FINAL:'THE FINAL' }
  const ref = r => { const x = /^([WL]):(.+)$/.exec(r || ''); if(!x || !TAG[x[2]]) return 'TBD'
    return (x[1]==='W' ? 'WINNER, ' : 'LOSER, ') + (/^(SF|F)/.test(x[2]) ? '' : 'GROUP ' + x[2][0] + ' ') + TAG[x[2]] }
  const bracket = rows => { const boxes = {}, links = []
    for(const m of rows){ if(!TAG[m.id]) continue
      const done = m.status==='done' && !!m.winner
      const side = k => { const id = m['team_'+k]
        return { id:id || null, name: id ? short(m['team_'+k+'_name']) : ref(m[k+'_from']), color: id ? COLORS[id] || '#FFFFFF' : null,
          score: done ? m['score_'+k] : null, state: !id ? 'open' : !done ? 'set' : m.winner===id ? 'won' : 'lost' } }
      boxes[m.id] = { id:m.id, tag:TAG[m.id], at:m.starts_at, done, a:side('a'), b:side('b') }
      for(const k of ['a','b']){ const x = /^([WL]):(.+)$/.exec(m[k+'_from'] || ''); if(x) links.push({ from:x[2], lose:x[1]==='L', to:m.id, side:k }) } }
    // a road lights up once the match it leaves is over, in the colour of the team that took it
    for(const l of links){ const f = boxes[l.from], t = f && f.done ? [f.a, f.b].findIndex(x => x.state===(l.lose ? 'lost' : 'won')) : -1
      l.row = t < 0 ? null : t; l.color = t < 0 ? null : [f.a, f.b][t].color }
    const f = boxes.FINAL, champ = f && f.done ? [f.a, f.b].find(x => x.state==='won') : null
    return { boxes, links, champion: champ ? champ.name : null } }
  // THE SCHEDULE SCREEN: the first week with a match still to play (two nights), the last one once all are in.
  // A match's three faces show only when both lineups are out, so neither team is given away alone.
  const week = (rows, lineups) => { const wk = m => Math.floor(m.slot / 2), day = at => new Date(at).toLocaleDateString('en-CA', { timeZone:'America/New_York' })
    const left = rows.filter(m => m.status!=='done').map(wk), w = left.length ? Math.min(...left) : Math.max(...rows.map(wk))
    const mine = rows.filter(m => wk(m)===w).sort((x, y) => new Date(x.starts_at) - new Date(y.starts_at) || x.seq - y.seq)
    const K = bracket(rows), nights = []
    for(const m of mine){ let n = nights.find(x => x.day===day(m.starts_at)); if(!n) nights.push(n = { day:day(m.starts_at), at:m.starts_at, matches:[] })
      const who = k => lineups.filter(l => l.match_id===m.id && l.team_id===m['team_'+k] && l.role==='starter').sort((x, y) => x.slot - y.slot).map(l => l.fighter_name)
      const a = m.team_a ? who('a') : [], b = m.team_b ? who('b') : []
      n.matches.push({ ...K.boxes[m.id], sudden:!!m.sudden, fighters: a.length && b.length ? [a, b] : null }) }
    // matches that share one start time are played in order, so only the first can carry the clock time
    for(const n of nights) n.matches.forEach((m, i) => { m.follows = i > 0 && m.at===n.matches[i-1].at })
    return { title: w===2 ? 'The Final 4' : 'Week ' + (w + 1), nights } }
  // WHICH VERSION OF THE SCHEDULE: 'week' = every night on one screen, 'night1' / 'night2', a match id for that
  // match alone, 'turns' = one night at a time. Something that is not on this week falls back to the whole week.
  const weekPages = (W, opt) => { const N = W.nights, night = n => ({ kind:'night', nights:[n] })
    if(!N.length) return []
    if(opt==='turns') return N.map(night)
    const k = /^night(\d)$/.exec(opt || ''); if(k && N[k[1]-1]) return [night(N[k[1]-1])]
    for(const n of N){ const m = n.matches.find(x => x.id===opt); if(m) return [{ kind:'one', nights:[{ ...n, matches:[m] }] }] }
    return [{ kind:'week', nights:N }] }
  // WHICH VERSION OF THE ROSTERS: 'all' eight on one screen, 'A' / 'B' a group, a team id for that team alone,
  // 'turns' = one team at a time.
  const rosterPages = (T, opt) => { const one = t => ({ kind:'team', title:'The Teams', teams:[t] })
    if(!T.length) return []
    if(opt==='turns') return T.map(one)
    const g = T.filter(t => t.grp===opt); if(opt && g.length) return [{ kind:'grp', title:'Group '+opt, teams:g }]
    const t = T.find(x => x.id===opt); return [t ? one(t) : { kind:'all', title:'The Teams', teams:T }] }
  // THE ROSTERS SCREEN: group A's four teams, then group B's; fighters first, backups last.
  const rosters = rows => { const T = {}
    for(const r of rows){ const t = T[r.team_id] = T[r.team_id] || { id:r.team_id, grp:r.grp || '', name:short(r.team_name), color:COLORS[r.team_id] || '#FFFFFF', people:[] }
      t.people.push({ name:r.fighter_name, photo:r.photo_url || null, backup:!!r.backup }) }
    return Object.values(T).map(t => ({ ...t, people:t.people.sort((x, y) => x.backup - y.backup || x.name.localeCompare(y.name)) }))
      .sort((x, y) => x.grp.localeCompare(y.grp) || x.name.localeCompare(y.name)) }
  return { bracket, week, weekPages, rosters, rosterPages, COLORS, fresh, short, need, total, score, won, boutNo, used, pick, canArm, arm, win, undo, firstNow, setFirst, turn, boxes, stamp }
})
