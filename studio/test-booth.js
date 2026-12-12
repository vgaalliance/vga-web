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

// ── freeSeat(): one Sit down button, the next free spot ──
const { freeSeat } = require('./booth-core.js')
eq(freeSeat({}), 'pbp', 'an empty table: the first spot')
eq(freeSeat(seating([{ id:'a', seat:'pbp', since:1 }, { id:'b', seat:'guest', since:2 }])), 'colour', 'the first spot nobody is in, left to right')
eq(freeSeat(seating([{ id:'a', seat:'pbp', since:1 }, { id:'b', seat:'colour', since:2 }, { id:'c', seat:'guest', since:3 }])), null, 'a full table: nowhere')
eq(freeSeat(null), 'pbp', 'never a crash on nobody present')

// ── the words ──
eq(whyNot(booked), null, 'a booked commentator gets no refusal')
eq(/Sign in/.test(whyNot(null)) && /Sign in/.test(whyNot({ signed_in:false })), true, 'signed out is told to sign in')
eq(/not booked on commentary/.test(whyNot(watcher)), true, 'not booked is told why, in words (B5)')
eq(/lead/.test(whyNot(watcher)), true, 'and who to ask')
eq(lostSeat('pbp', { name:'XANDER' }), 'XANDER sat in play-by-play a moment before you. Pick another seat.', 'losing a seat names who won it (B6)')
eq(lostSeat('nope', null), 'Somebody sat in that seat a moment before you. Pick another seat.', 'never a crash on a missing winner')

// ── settings(): what comes back out of the browser is clamped (B10) ──
const { SKINS, settings, mouthStep, MOUTH } = require('./booth-core.js')
eq(settings(null), { skin:null, pose:1, at:12, hold:160, smooth:30, bob:4, lean:4, pos:null, up:0, x:0, size:100 }, 'nothing saved: the defaults')
eq([settings({ up:-900, x:999, size:10 }).up, settings({ up:-900, x:999, size:10 }).x, settings({ up:-900, x:999, size:10 }).size], [-700, 200, 30],
   'a position off the table is pulled back onto it, and nobody shrinks to nothing')
eq(settings({ skin:'HPCS', pose:9, at:-5, hold:'250', smooth:200, bob:'x', lean:null }),
   { skin:'HPCS', pose:4, at:2, hold:250, smooth:90, bob:4, lean:4, pos:null, up:0, x:0, size:100 }, 'out of range is clamped, rubbish is the default')
eq(settings({ skin:'nobody-drew-this' }).skin, null, 'a skin that is not on the shelf is no skin (the silhouette)')
eq(SKINS.every(s => s.key && s.label && /\/$/.test(s.dir)), true, 'every skin has a key, a name and a folder')

// ── across(): where a dragged person is drawn ──
const { across } = require('./booth-core.js')
eq(across(settings({}), 480, 480), 480, 'never dragged: their chair')
eq(across(settings({ x:60 }), 480, 480), 540, 'a nudge saved before dragging existed still counts')
eq([across(settings({ pos:1300, x:60 }), 480, 480), across(settings({ pos:1300 }), 1440, 1440)], [1300, 1300], 'dragged: the same place on the table whichever chair they are handed')
eq(across(settings({ pos:0 }), 960, 960), 0, 'the far left edge is a place, not "never dragged"')
eq(across(settings({ pos:580 }), 960, 480), 1060, 'a one-seat source moves them by the same amount in its own frame')
eq([settings({ pos:-50 }).pos, settings({ pos:5000 }).pos, settings({ pos:'x' }).pos, settings({ pos:700.4 }).pos], [0, 1920, null, 700], 'nobody can be dragged off the table')

const { poseFor } = require('./booth-core.js')
const fs = require('fs'), path = require('path')
eq(SKINS.every(k => k.poses >= 1 && k.poses <= 4 && k.fit && k.fit.h > 0 && k.fit.y >= 0), true, 'every skin says how many poses it has and where it stands')
eq(SKINS.flatMap(k => Array.from({ length: k.poses }, (_, i) => ['p' + (i + 1), 'p' + (i + 1) + '-open']).flat()
  .filter(f => !fs.existsSync(path.join(__dirname, k.dir, f + '.png'))).map(f => k.key + '/' + f)), [], 'every frame a skin promises is on disk')
eq(new Set(SKINS.map(k => k.key)).size, SKINS.length, 'no two skins share a key')
eq([poseFor('KAZEKAGE', 3), poseFor('HPCS', 3), poseFor('HPCS', 9), poseFor('nope', 4)], [1, 3, 4, 1], 'a pose the skin does not have falls back to one it does')

// ── the table screen's memory: nobody leaves on a blip, nobody enters on a reload ──
{
  const { holdSeats, remembered, HOLD, REMEMBER } = require('./booth-core.js')
  const A = { id:'a', seat:'pbp', name:'A', since:1 }, B = { id:'b', seat:'colour', name:'B', since:2 }
  let h = holdSeats({ pbp:A, colour:B }, {}, {}, 1000)
  eq(Object.keys(h.sitting), ['pbp', 'colour'], 'an empty list does not empty the table at once')
  eq(Object.keys(holdSeats(h.sitting, {}, h.gone, 1000 + HOLD - 1).sitting).length, 2, 'they are held for the whole hold')
  eq(holdSeats(h.sitting, {}, h.gone, 1000 + HOLD), { sitting:{}, gone:{} }, 'and gone after it')
  h = holdSeats(h.sitting, { pbp:A, colour:B }, h.gone, 2000)
  eq(h, { sitting:{ pbp:A, colour:B }, gone:{} }, 'back inside the hold: nothing moved, and the clock starts over')
  const C = { id:'c', seat:'pbp', name:'C', since:9 }
  eq(holdSeats({ pbp:A }, { pbp:C }, {}, 0).sitting, { pbp:C }, 'somebody new in the seat wins at once')
  const A2 = { ...A, seat:'guest' }
  eq(holdSeats({ pbp:A }, { guest:A2 }, {}, 0).sitting, { guest:A2 }, 'a person who moved is never drawn twice')
  eq(holdSeats({ pbp:A }, { pbp:{ ...A, pose:3 } }, {}, 0).sitting.pbp.pose, 3, 'a change by the person sitting shows at once')
  const raw = JSON.stringify({ at:1000, sitting:{ pbp:A, colour:B } })
  eq(remembered(raw, 2000), { pbp:A, colour:B }, 'a reload draws the last table')
  eq(remembered(raw, 1000 + REMEMBER), {}, 'but never one from hours ago')
  eq([remembered(null, 0), remembered('{', 0), remembered('{"at":1}', 2), remembered(raw, 0)], [{}, {}, {}, {}], 'nothing saved, or something broken, is an empty table')
}

// ── mouthStep(): the mouth, block by block ──
const run = (levels, cfg, dt = 23) => { let st = null, t = 0; const out = []
  for(const lv of levels){ st = mouthStep(st, lv, t, cfg); out.push({ t, open: st.open, send: st.send }); t += dt }
  return out }
const quiet = Array(10).fill(0), loud = Array(10).fill(40)
let r = run([...quiet, ...loud, ...quiet, ...quiet], { smooth:0 })
eq(r.slice(0, 10).every(x => !x.open), true, 'silence: the mouth stays shut')
eq(r[10].open, true, 'a loud block opens it at once')
eq(r[10].send, true, 'and the change is sent')
const shutAt = r.findIndex((x, i) => i > 19 && !x.open)
eq(shutAt * 23 - 19 * 23 >= 160, true, 'after the talking stops it stays open for the hold, then shuts')
// while open, re-sent at least every 200ms (the table gives up at 700ms)
r = run(Array(100).fill(40), { smooth:0 })
const sends = r.filter(x => x.send).map(x => x.t)
eq(sends.slice(1).every((t, i) => t - sends[i] <= MOUTH.openEvery + 23), true, 'an open mouth is re-sent every 200ms')
eq(MOUTH.openEvery * 3 <= MOUTH.tableTimeout + 100, true, 'so three re-sends fit inside the table\'s 700ms shut-off')
// while shut, a heartbeat every 1.5s, never a flood
r = run(Array(200).fill(0), { smooth:0 })
eq(r.filter(x => x.send).length <= 4, true, 'a shut mouth is only re-sent every 1.5s')
// a flapping level never sends faster than every 100ms
r = run(Array(60).fill(0).map((_, i) => i % 2 ? 40 : 0), { smooth:0, hold:60 }, 10)
const s2 = r.filter(x => x.send).map(x => x.t)
eq(s2.slice(1).every((t, i) => t - s2[i] >= MOUTH.minGap), true, 'a flapping mic never sends closer than 100ms apart')
// smoothing: one click is not speech
r = run([0, 0, 0, 40, 0, 0, 0], { smooth:80, at:12 })
eq(r.some(x => x.open), false, 'with smoothing, a single click does not open the mouth')
// the threshold is the line on the meter
eq(run([20, 20], { smooth:0, at:30 }).some(x => x.open), false, 'under the line: shut')
eq(run([20, 20], { smooth:0, at:15 }).some(x => x.open), true, 'over the line: open')

console.log(bad ? `\n${bad} of ${n} FAILED` : `booth: ${n} assertions passed`)
process.exit(bad ? 1 : 0)
