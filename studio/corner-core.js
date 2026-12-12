/* ── The CORNER FILE (the dossier between rounds): what each row says ──
   DOM-free and DB-free, tested in test-corner.js. Drawn by corner-file.js.

   The same slim rows for every fighter, in the same order: name, flag + division
   rank with P4P beside it, record, the last three fights as boxes (newest
   first, N/A where we do not know one), KO wins, height, reach, stance, then one highlight line. A fact nobody
   entered is left out rather than shown as a dash, so only the bottom moves.

   · The boxes are the fights BEHIND THE RECORD ABOVE THEM: a pro's GFL fights
     are left out, or a 2-0 stands next to four boxes. A pro who has not fought
     as a pro yet shows the GFL record and the GFL fights, and both say GFL.
   · Many fights from before UBA are only a number in the record, not a row. When
     the record is all wins (or all losses) those fights are known anyway, so the
     empty boxes are filled. A mixed record is never guessed at: that box is N/A.
   · A No Contest and a cancelled bout are not results, so they get no box.
   · The highlight is the first of these that is true. The last one always is. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory()
  else root.CORNERCORE=factory()
})(typeof self!=='undefined'?self:this, function(){
  const NAME={ lightweight:'Lightweight', middleweight:'Middleweight', light_heavyweight:'Light heavyweight', heavyweight:'Heavyweight' }
  const div=w=>NAME[w]||String(w||'').replace(/_/g,' ')
  const rec=(w,l,d)=>`${+w||0}-${+l||0}`+(+d>0?`-${+d}`:'')
  const cap=s=>s ? String(s).charAt(0).toUpperCase()+String(s).slice(1) : ''
  const feet=h=>+h>=36 && +h<=96 ? `${Math.floor(Math.round(+h)/12)}'${Math.round(+h)%12}"` : String(h||'').trim()
  const inches=r=>+r>0 ? `${+r}"` : String(r||'').trim()
  const result=f=>/no contest|cancel/i.test(f.method||'') ? null : f.won===true ? 'W' : f.won===false ? 'L' : 'D'

  /* card    a fighter_cards row after RANKCORE.fix (rank, prev_rank, p4p, champ_divs …)
     fights  fighter_matches, newest first; opp_rank is the opponent's division place now
     o       { tonight, opp, event, title, titleDiv, gym } about the next fight and the gym */
  const facts=c=>[['KO wins',+c.ko_wins>0?String(+c.ko_wins):''],['Height',feet(c.height)],['Reach',inches(c.reach)],['Stance',cap(c.stance)]].filter(x=>x[1]&&x[1]!=='0')
  /* A control link still running an older file sends a card without the facts, and
     its boxes oldest first. The overlay finishes the card from the rest of the same
     message, so the two pages never have to be refreshed in step. */
  function complete(d){
    const c=d.corner
    if(c.facts) return c
    const form=(c.form||[]).slice().reverse().slice(0,3); while(form.length<3) form.push('N/A')
    return { ...c, form, facts:facts({ ko_wins:d.ko, height:d.height, reach:d.reach, stance:d.stance }) }
  }
  function corner(card, fights, o){
    o=o||{}
    const am=card.level==='amateur', n=(+card.wins||0)+(+card.losses||0)+(+card.draws||0)
    const amN=(+card.am_wins||0)+(+card.am_losses||0)+(+card.am_draws||0)
    const gfl=!am && n===0 && amN>0
    const mine=(fights||[]).filter(f=>!f.off_record && result(f) && (f.bout_level==='amateur')===(am||gfl))
    let run=0; while(mine[run] && result(mine[run])==='W') run++
    const form=mine.slice(0,3).map(result), [W,L,D]=(gfl?[card.am_wins,card.am_losses,card.am_draws]:[card.wins,card.losses,card.draws]).map(x=>+x||0)
    const only=W&&!L&&!D ? 'W' : L&&!W&&!D ? 'L' : null
    while(only && form.length<Math.min(3,W+L)) form.push(only)
    while(form.length<3) form.push('N/A')
    const best=mine.filter(f=>result(f)==='W' && +f.opp_rank>0).sort((a,b)=>a.opp_rank-b.opp_rank)[0]
    const up=card.rank && card.prev_rank ? card.prev_rank-card.rank : 0
    const belts=card.champ_divs||[]
    const defends=belts.length && (!o.titleDiv || belts.includes(o.titleDiv))
    const highlight =
        o.tonight && o.title ? (defends ? 'Defends the title tonight' : 'Title shot tonight')
      : n===0 && o.tonight   ? (am ? 'First GFL fight tonight' : 'Pro debut tonight')
      : !(+card.losses) && +card.wins>1 ? (am ? 'Unbeaten in GFL' : 'Unbeaten as a pro')
      : run>=3               ? `${run} wins in a row`
      : up>=2                ? `Up ${up} spots to #${card.rank}`
      : best                 ? `Beat #${best.opp_rank} ${best.opponent_name}`
      : o.gym                ? (/\bgym\b/i.test(o.gym) ? `Trains at ${o.gym}` : `Trains at ${o.gym} gym`)
      : o.opp                ? (o.tonight ? `Tonight vs ${o.opp}` : `Next vs ${o.opp}`)
      : 'discord.gg/uba'
    return {
      name: card.display_name, country: card.country||null, champ: belts.length>0,
      tag: belts.length ? belts.map(div).join(' & ')+' champion' : card.rank ? `#${card.rank} ${div(card.rank_weight_class)}` : div(card.weight_class),
      p4p: card.p4p ? `#${card.p4p} P4P` : '',
      record: gfl ? rec(card.am_wins,card.am_losses,card.am_draws) : rec(card.wins,card.losses,card.draws),
      recordLabel: gfl ? 'GFL record' : 'Record',
      form, formLabel: gfl ? 'GFL fights' : 'Recent fights',
      facts: facts(gfl ? {...card,ko_wins:0} : card),
      highlight }
  }
  // a name of several words goes on two lines, split where the halves are closest in length
  function lines(name){
    const n=String(name||'').trim(), w=n.split(/\s+/); let out=[n], best=1e9
    if(w.length>1 && n.length>12) for(let i=1;i<w.length;i++){
      const a=w.slice(0,i).join(' '), b=w.slice(i).join(' '), m=Math.max(a.length,b.length)
      if(m<best){ best=m; out=[a,b] } }
    return out
  }
  return { corner, complete, lines }
})
