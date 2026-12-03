/* Tests for booth-core.js — who sits where at the commentary table, and what
   the commentator's page offers. Run:  node studio/test-booth.js
   Plan: docs/commentator-booth-plan.md (B5, B6, B8) in the VGA Systems repo. */
const { SEATS, seating, seatRows, whyNot, lostSeat } = require('./booth-core.js')

let n=0, bad=0
const eq=(got,want,what)=>{ n++
  const g=JSON.stringify(got), w=JSON.stringify(want)
  if(g!==w){ bad++; console.log(`  ✗ ${what}\n      got  ${g}\n      want ${w}`) }
}
const who = s => Object.fromEntries(Object.entries(s).map(([k,p]) => [k, p.id]))

eq(SEATS.map(s => s.key), ['pbp','colour','guest'], 'three seats, left to right (B6)')

// ── seating(): the rule the page and the screen share ──
eq(who(seating([{ id:'a', seat:'pbp', since:1 }, { id:'b', seat:'colour', since:2 }])), { pbp:'a', colour:'b' }, 'one person per seat')
eq(who(seating([{ id:'late', seat:'pbp', since:9 }, { id:'early', seat:'pbp', since:3 }])), { pbp:'early' }, 'two on one seat: the earlier wins, whatever order they arrive in')
eq(who(seating([{ id:'z', seat:'pbp', since:5 }, { id:'a', seat:'pbp', since:5 }])), { pbp:'a' }, 'a tie goes to the lower id, so every page agrees')
eq(who(seating([{ id:'a', seat:'pbp', since:1 }, { id:'a', seat:'guest', since:7 }])), { guest:'a' }, 'two tabs, one person: their newest counts, and they sit once')
eq(who(seating([{ id:'a', seat:null, since:1 }, { id:'b', seat:'throne', since:1 }, { seat:'pbp', since:1 }])), {}, 'no seat, a seat that does not exist, or no id: sits nowhere')
eq(who(seating(null)), {}, 'nobody present is an empty table, never a crash')
// a newer tab of the earlier person must not lose them a seat they already won
eq(who(seating([{ id:'a', seat:'pbp', since:1 }, { id:'b', seat:'pbp', since:4 }, { id:'a', seat:'pbp', since:6 }])), { pbp:'b' },
   'a person who re-sits gets a NEW time: the other person, already waiting, wins (re-sitting is a new claim)')

// ── seatRows(): what the page offers ──
const booked = { signed_in:true, id:'me', name:'ME', may_sit:true }
const watcher = { signed_in:true, id:'w', name:'WATCHER', may_sit:false }
const st = r => r.map(x => x.state + (x.action ? ':' + x.action : ''))
eq(st(seatRows(booked, {})), ['free:Sit here','free:Sit here','free:Sit here'], 'booked, empty table: every seat offered')
eq(st(seatRows(watcher, {})), ['closed','closed','closed'], 'not booked: no seat buttons at all (B5)')
const sat = seating([{ id:'me', seat:'colour', name:'ME', since:1 }, { id:'x', seat:'pbp', name:'XANDER', since:2 }])
eq(st(seatRows(booked, sat)), ['taken','mine:Stand up','free:Move here'], 'sitting: your seat says Stand up, a free one says Move here, a taken one has no button')
eq(seatRows(booked, sat)[0].who, 'XANDER', 'a taken seat names who is in it')
eq(st(seatRows(watcher, sat)), ['taken','taken','closed'], 'a watcher still sees who is sitting')
eq(st(seatRows(null, {})), ['closed','closed','closed'], 'signed out: nothing offered')

// ── the words ──
eq(whyNot(booked), null, 'a booked commentator gets no refusal')
eq(/Sign in/.test(whyNot(null)) && /Sign in/.test(whyNot({ signed_in:false })), true, 'signed out is told to sign in')
eq(/not booked on commentary/.test(whyNot(watcher)), true, 'not booked is told why, in words (B5)')
eq(/lead/.test(whyNot(watcher)), true, 'and who to ask')
eq(lostSeat('pbp', { name:'XANDER' }), 'XANDER sat in play-by-play a moment before you. Pick another seat.', 'losing a seat names who won it (B6)')
eq(lostSeat('nope', null), 'Somebody sat in that seat a moment before you. Pick another seat.', 'never a crash on a missing winner')

console.log(bad ? `\n${bad} of ${n} FAILED` : `booth: ${n} assertions passed`)
process.exit(bad ? 1 : 0)
