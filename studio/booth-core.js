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

  const api = { SEATS, seating, seatRows, whyNot, lostSeat }
  if(typeof module !== 'undefined' && module.exports) module.exports = api
  else root.BoothCore = api
})(typeof window !== 'undefined' ? window : globalThis)
