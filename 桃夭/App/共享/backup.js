// 仅随离线 App 加载。兼容早期的本地存档和不含小家或菜园进度的旧版备份。
;(() => {
  'use strict'
  const store = 'miban-shop.v1', game = 'miban-shop', version = 1
  const maxBytes = 256 * 1024
  const ingredients = ['rice','peach','leaf','yam','berry']
  const stock = ['rice','bag','flour','mochi',null]
  const collection = ingredients.concat('bag','flour','mochi','cake','carp','blue','shrimp','pink')
  const pairSets = [
    ['peach','berry','mochi','leaf','rice','yam','flour','cake'],
    ['carp','blue','shrimp','pink','pole','basket','lantern','leaf'],
    ['suit0','suit1','suit2','suit6','suit12','suit10','suit17','suit19']
  ]
  function check(condition) {
    if (!condition) throw new Error('存档数据不完整或超出范围')
  }
  function record(value) {
    check(value && Object.getPrototypeOf(value) === Object.prototype)
    return value
  }
  function integer(value, max = 1e12, min = 0) {
    check(Number.isSafeInteger(value) && value >= min && value <= max)
    return value
  }
  function flag(value) {
    check(typeof value === 'boolean')
    return value
  }
  function list(value, size) {
    check(Array.isArray(value) && value.length === size)
    return value
  }
  function ids(value, count) {
    check(Array.isArray(value) && value.length <= count && new Set(value).size === value.length)
    return value.map(i => integer(i, count - 1))
  }
  function counts(value, allowed, max) {
    const result = {}
    for (const key of Object.keys(record(value))) {
      check(allowed.includes(key))
      result[key] = integer(value[key], max)
    }
    return result
  }
  function board(value, size, allowed) {
    check(list(value, size).every(k => allowed.includes(k)))
    return value.slice()
  }
  const empty = v => Object.keys(record(v)).length === 0

  function homeData(value) {
    if (value === undefined) {
      return {level:0, owned:[], placed:[-1,-1,-1,-1], visited:false, invites:0}
    }
    const h = record(value)
    const level = integer(h.level,2)
    const owned = ids(h.owned,12)
    const invites = h.invites === undefined ? 0 : integer(h.invites,Number.MAX_SAFE_INTEGER)
    check(level > 0 || (!owned.length && invites === 0))
    // 每个位置对应同类的三件家具。-1 表示这个位置留空。
    const placed = list(h.placed,4).map((id,i) => {
      integer(id,11,-1)
      check(id === -1 || (owned.includes(id) && Math.floor(id/3) === i))
      return id
    })
    return {level, owned, placed, visited:flag(h.visited), invites}
  }

  function farmData(value) {
    // 旧版第一次开垦时有一块成熟的稻田。已收完的三块空地照原样保留。
    if (value === undefined) {
      return {plots:[{crop:'rice',ready:1,watered:true},null,null],
        produce:{rice:0,yam:0,leaf:0}, pet:'', feeds:0, catFeeds:0,
        favor:[0,0,0,0], bonds:[0,0,0,0,0,0], guests:[]}
    }
    const f = record(value)
    const amount = v => integer(v,Number.MAX_SAFE_INTEGER)
    const plots = list(f.plots,3).map(p => {
      if (p === null) return null
      record(p)
      check(['rice','yam','leaf'].includes(p.crop))
      return {crop:p.crop, ready:integer(p.ready,Number.MAX_SAFE_INTEGER,1), watered:flag(p.watered)}
    })
    const stock = record(f.produce)
    const produce = {rice:amount(stock.rice), yam:amount(stock.yam), leaf:amount(stock.leaf)}
    check(['','cat','dog'].includes(f.pet))
    const guests = ids(f.guests,4).sort((a,b) => a-b)
    check(guests.length === 0 || guests.length === 2)
    return {plots, produce, pet:f.pet, feeds:amount(f.feeds), catFeeds:amount(f.catFeeds),
      favor:list(f.favor,4).map(amount), bonds:list(f.bonds,6).map(amount), guests}
  }

  function silkData(value) {
    const h = record(value)
    const total = integer(h.total)
    check(Array.isArray(h.history) && h.history.length <= Math.min(total, 50))
    const history = h.history.map(v => {
      record(v)
      check([0,1,2,5,12,30].includes(v.silk))
      check(v.id<21||v.id>=24)
      return {id:integer(v.id,29,5), no:integer(v.no,total,1), fresh:flag(v.fresh),
        silk:v.silk, guarantee:flag(v.guarantee)}
    })
    return {total, sr:integer(h.sr,9), ssr:integer(h.ssr,29),
      thread:integer(h.thread), gift:flag(h.gift), history}
  }

  function diningData(value, level, sweets) {
    const d = record(value)
    const totals = {served:integer(d.served), stars:integer(d.stars), day:integer(d.day),
      today:integer(d.today), income:integer(d.income)}
    // 保留旧单桌档的步骤，由进入米铺时的迁移逻辑统一补上客人和新桌。
    if (d.seats === undefined) {
      return {...totals, recipe:integer(d.recipe,8), step:integer(d.step,4),
        picked:integer(d.picked,3), miss:integer(d.miss,2)}
    }
    // 从闯关界面扩建后，玩家可能还没回铺开第二桌。
    check(Array.isArray(d.seats) && d.seats.length >= 1 && d.seats.length <= (level ? 2 : 1))
    const seats = d.seats.map(item => {
      const seat = record(item)
      const fresh=seat.fresh===undefined?'':seat.fresh
      check(['','rice','leaf','yam','carp','blue','shrimp','pink'].includes(fresh)&&(!fresh||seat.step>=2))
      const snack=seat.snack===undefined?'':seat.snack
      if(snack!==''){
        check(sweets?.stock && Object.keys(sweets.stock).includes(snack))
        check((seat.step===3||seat.step===4) && !seat.picked && !seat.miss && !seat.wrong &&
          !fresh && !seat.signature && !seat.ice)
      }
      return {guest:integer(seat.guest,3), recipe:integer(seat.recipe,8), step:integer(seat.step,4),
        ...(snack?{snack}:{}),
        picked:integer(seat.picked,2), miss:integer(seat.miss,2), wrong:integer(seat.wrong,255),
        ...(seat.ice===true&&['rice','leaf','yam'].includes(fresh)?{ice:true}:{}),fresh, signature:seat.signature===undefined?false:flag(seat.signature)}
    })
    return {...totals, active:integer(d.active,seats.length-1), next:integer(d.next), seats,
      perfect:integer(d.perfect), claimed:flag(d.claimed)}
  }

  // 游园三种半局各有自己的可恢复字段，牌面只接受本局图集内的资源名。
  function fairData(value) {
    const f = record(value)
    const wins = list(f.wins,3).map(n => integer(n))
    const stars = list(f.stars,3).map(n => integer(n,3))
    const [pair, fruit, pipe] = list(f.rounds,3)
    const rounds = [{},{},{}]
    if (!empty(pair)) {
      const n = wins[0] < 2 ? 8 : wins[0] < 5 ? 12 : 16
      const cards = board(pair.cards,n,pairSets[wins[0] % 3])
      const hit = ids(pair.hit,n), first = integer(pair.first,n-1,-1)
      check(!hit.includes(first) && hit.length < n &&
        cards.every(k => cards.filter(c => c === k).length === 2) &&
        hit.every(i => hit.filter(j => cards[i] === cards[j]).length === 2))
      rounds[0] = {cards, hit, first, moves:integer(pair.moves), study:flag(pair.study)}
    }
    if (!empty(fruit)) {
      const c = record(fruit.catch)
      check(c.level === wins[1]+1 && Number.isFinite(c.t) && c.t >= 0 && c.t < 20000 &&
        Number.isFinite(c.x) && c.x >= .13 && c.x <= .87)
      rounds[1] = {catch:{level:c.level, seed:integer(c.seed,0xffffffff), t:c.t, x:c.x,
        score:integer(c.score,29), fruit:integer(c.fruit,23)}}
    }
    if (!empty(pipe)) {
      const garden = wins[2]+1, cells = garden < 3 ? 9 : garden < 7 ? 16 : 25
      check(pipe.garden === garden && pipe.done === false)
      rounds[2] = {garden, angles:list(pipe.angles,cells).map(n => integer(n,3)),
        steps:integer(pipe.steps), done:false}
    }
    return {wins, stars, rounds, seen:flag(f.seen), resume:integer(f.resume,2,-1)}
  }

  function sweetsData(value) {
    const d = record(value)
    const dishes = Object.keys(window.pastry.menu)
    check(d.focus === 'cake' || dishes.includes(d.focus))
    const allCounts=(table,keys)=>{
      const values=counts(table,keys)
      check(Object.keys(values).length===keys.length)
      return values
    }
    const sold=allCounts(d.sold,dishes)
    // 1.56 只有售出的新品。不能把残缺的点心柜当成空柜，丢掉半路上的货。
    if(d.keep===undefined){
      check(['stock','served','made','guests'].every(key=>d[key]===undefined))
      return {focus:d.focus,sold}
    }
    const products=['cake',...dishes]
    const stock=allCounts(d.stock,products),served=allCounts(d.served,products)
    const guests=list(d.guests,4).map(n=>integer(n))
    check(guests.reduce((a,b)=>a+b,0)===Object.values(served).reduce((a,b)=>a+b,0))
    return {focus:d.focus,sold,keep:flag(d.keep),stock,served,guests,made:allCounts(d.made,dishes)}
  }

  // 不展开文件中的对象。仅新建游戏认识的字段，未识别的额外字段不会写入本机。
  function clean(value) {
    const v = record(value)
    const legacy = v.fair === undefined
    // 旧版没有百味食谱，沿用当时的棋盘和手账范围。新食谱由当前游戏的配方表校验。
    const sweets = v.sweets === undefined ? null : sweetsData(v.sweets)
    const owned = ids(v.owned, legacy ? 21 : 32)
    check(owned.includes(0) && owned.includes(v.suit))
    const match = {}, merge = {}, fish = {}
    if (!empty(v.match)) match.board = board(v.match.board,25,ingredients)
    if (!empty(v.merge)) {
      const valid = sweets ? window.pastry.valid : k => stock.includes(k)
      merge.board = list(v.merge.board,16).slice()
      check(merge.board.every(valid) && valid(v.merge.pocket))
      merge.pocket = v.merge.pocket
    }
    if (!empty(v.fish)) {
      fish.total = integer(v.fish.total)
      fish.perfectCount = integer(v.fish.perfectCount,fish.total)
    }
    const result = {coins:integer(v.coins), orders:integer(v.orders),
      progress:counts(v.progress,ingredients,36), match, merge, fish,
      cakes:integer(v.cakes), bonus:integer(v.bonus), found:counts(v.found,collection),
      owned, suit:v.suit, claimed:ids(v.claimed,legacy ? 9 : sweets ? 14 : 12),
      sound:flag(v.sound), silk:silkData(v.silk), home:homeData(v.home), farm:farmData(v.farm)}
    if (sweets) {
      result.sweets = sweets
      const kinds = window.pastry.variety(result)
      check(!result.claimed.includes(12) || kinds >= 3)
      check(!result.claimed.includes(13) || kinds >= 6)
    }
    if(v.creel!==undefined)result.creel=counts(v.creel,['carp','blue','shrimp','pink'])
    if(v.ferry!==undefined){
      const d=record(v.ferry)
      const found=list(d.found,4).map(n=>integer(n))
      const tank=list(d.tank,4).map((n,i)=>integer(n,found[i]))
      const box=flag(d.box),armed=flag(d.armed),sailing=flag(d.sailing)
      const sent=integer(d.sent),released=integer(d.released,sent),nonce=integer(d.nonce)
      const order=d.order,cargo=d.cargo,packed=d.packed===undefined?'':d.packed
      const dessert=sweets?.stock && Object.keys(sweets.made).includes(order)
      const cake=order==='cake'||order==='pair',fish=order==='fish'||order==='pair'
      check(order===''||dessert||cake||fish)
      check(['','carp','pink','pollen','reed','starfin','moon'].includes(cargo))
      check(!armed||cake&&!box&&!sailing)
      const fishIndex=['pollen','reed','starfin','moon'].indexOf(cargo)
      check(fishIndex<0||tank[fishIndex]<found[fishIndex])
      check(nonce>=sent)
      if(sailing){
        check(nonce>sent && order && fish===!!cargo)
        // 现做的桃花糕走原有留笼位。点心柜装船的货单独记录，撤单时按来源退回。
        if(cake)check(box?packed==='':sweets?.stock&&packed==='cake')
        else check(packed===(dessert?order:''))
      }else check(!cargo && packed==='')
      const path=d.path===undefined?[]:d.path
      check(Array.isArray(path)&&path.length<=32&&(sailing||!path.length))
      result.ferry={spot:integer(d.spot,2),path:path.map(n=>integer(n,8)),found,tank,box,armed,order,cargo,
        ...(sweets?.stock?{packed}:{}),nonce,sailing,sent,released}
    }
    if(v.dispatch!==undefined){
      const d=record(v.dispatch),sent=list(d.sent,4).map(n=>integer(n))
      check(sent.reduce((a,b)=>a+b,0)===result.orders)
      result.dispatch={sent,pick:integer(d.pick,2)}
    }
    if(v.mido!==undefined){
      const m=record(v.mido)
      const jobs=['help','counter','runner','rest']
      check(jobs.includes(m.job)&&['flower','fast'].includes(m.plan))
      result.mido={joined:flag(m.joined),job:m.job,plan:m.plan,used:flag(m.used),photo:flag(m.photo),
        memories:m.memories===undefined?[]:ids(m.memories,5),owned:ids(m.owned,6),wear:integer(m.wear,5),charge:integer(m.charge,3),level:integer(m.level,2),bond:integer(m.bond)}
      if(m.inPlay!==undefined){check(jobs.includes(m.inPlay));result.mido.inPlay=m.inPlay}
      if(m.lili!==undefined){check(['pick','guard','rest'].includes(m.lili));result.mido.lili=m.lili}
    }
    if (v.dining !== undefined) result.dining = diningData(v.dining, result.mido?.level, sweets)
    if(sweets?.stock){
      // 取出后尚未结账、送达的点心既不在柜里也未计销量，不能重复装在桌上、船上。
      for(const k of Object.keys(sweets.made)){
        const plated=(result.dining?.seats||[]).filter(seat=>seat.snack===k).length
        const packed=Number(result.ferry?.packed===k)
        check(sweets.made[k]>=sweets.sold[k]+sweets.served[k]+sweets.stock[k]+plated+packed)
      }
    }
    if (window.rainHome) {
      result.rainHome = window.rainHome.read(v.rainHome)
      for(const suit of result.rainHome.photos)check(suit===-1||owned.includes(suit))
      if(result.rainHome.story||window.rainHome.seen(result)){
        check([1,3].includes(v.umbrella?.first))
        const first=v.umbrella.first===1?0:1
        if(window.rainHome.seen(result))check(result.rainHome.photos[first]>=0)
        else check(result.rainHome.story.path===first)
      }
    }
    if (window.townClock) result.daybook = window.townClock.read(v.daybook)
    if (window.stroll) result.stroll = window.stroll.read(v.stroll)
    if (window.cozyRoom) result.cozyRoom = window.cozyRoom.read(v.cozyRoom)
    if (window.merchant) result.merchant = window.merchant.read(v.merchant)
    if (window.seasons) result.seasons = window.seasons.read(v.seasons)
    if (window.umbrella) result.umbrella = window.umbrella.read(v.umbrella)
    if (window.pound) result.pound = window.pound.read(v.pound)
    if (window.relay) result.relay = window.relay.read(v.relay)
    if (window.rainStall) result.rainStall = window.rainStall.read(v.rainStall)
    if (result.rainStall) {
      const rain = result.rainStall, meals = result.dining?.served || 0
      const day = 1 + Math.floor(result.daybook.tick / 4)
      check(rain.day <= day && rain.served <= meals && (!rain.open || rain.open.day <= day))
      check(!rain.book || rain.book.day <= day)
      check(!rain.open || rain.open.helper !== 2 || result.mido.joined)
      check(result.umbrella.start <= meals && result.relay.sent <= meals)
      check(!result.relay.path.length || result.umbrella.seen)
      if (result.rainHome.story || window.rainHome.seen(result)) check(window.umbrella.canEnd(result))
    }
    if (window.neighborBonds) result.friendships = window.neighborBonds.read(v.friendships)
    if(v.market!==undefined)result.market=nightMarket.read(v.market,result.mido?.level)
    if(window.tableLog)result.dinner=window.tableLog.read(v)
    if(window.cleanCook)result.cook=window.cleanCook(v.cook)
    if(window.readBazaar)result.bazaar=window.readBazaar(v)
    if(window.readSewing)result.sewing=window.readSewing(v)
    if(window.readLoft)result.loft=window.readLoft(v)
    if(window.readKiosk)result.kiosk=window.readKiosk(v.kiosk)
    if(window.readNeedle)Object.assign(result,window.readNeedle(v))
    if(v.stalls!==undefined&&window.readStalls)result.stalls=window.readStalls(v.stalls)
    if(v.letters!==undefined&&window.readLetters)result.letters=window.readLetters(v.letters)
    if(v.decor!==undefined)result.decor=shopIdentity.read(v.decor,result.dining?.stars||0)
    if(v.regulars!==undefined){
      const r=record(v.regulars),limit=3+3*(result.mido?.level||0)
      result.regulars={special:integer(r.special,limit-1,-1),visits:list(r.visits,4).map(n=>integer(n)),
        stamps:list(r.stamps,4).map((n,i)=>{
          check((integer(n,511)&specials.bits(i)&((1<<limit)-1))===n)
          return n
        })}
      for(const seat of result.dining?.seats||[])if(seat.signature)
        check(seat.step>=2&&seat.recipe<limit&&specials.likes(seat.guest,seat.recipe))
    }
    if(v.mido?.frames!==undefined){
      const frames=record(v.mido.frames)
      result.mido.frames={}
      for(const key of ['shop','home'])if(frames[key]!==undefined){
        const id=integer(frames[key],4)
        check(result.mido.memories.includes(id))
        result.mido.frames[key]=id
      }
    }
    if(v.mido?.walls!==undefined){
      const walls=record(v.mido.walls)
      result.mido.walls={}
      for(const key of ['shop','home']){
        const seen=new Set()
        result.mido.walls[key]=list(walls[key],6).map(item=>{
          if(item===null)return null
          const id=integer(record(item).id,14)
          if(id<5)check(result.mido.memories.includes(id))
          else if(id>=13)check(result.rainHome?.photos?.[id-13]>=0)
          else if(id>=9)check(window.hasMorningArt(v,id-9))
          else record(list(result.keepsakes??v.keepsakes,4)[id-5])
          check(!seen.has(id))
          seen.add(id)
          return {id,style:integer(item.style,3)}
        })
      }
    }
    if(v.route!==undefined){
      const r=record(v.route)
      const seq=(a,max,len)=>{check(Array.isArray(a)&&a.length<=len);return a.map(v=>integer(v,max,-1))}
      const path=result.route={
        edition:integer(r.edition??1,4),span:integer(r.span??100,400),legacy:!!r.legacy,keepBudget:!!r.keepBudget,
        help:integer(r.help??0,2),start:integer(r.start??0,result.orders),
        cleared:seq(r.cleared||[],24,25),picked:seq(r.picked||[],24,25),touched:seq(r.touched||[],24,25),
        stars:seq(r.stars||[],3,result.orders)
      }
      if(path.edition===4){
        path.cursor=integer(r.cursor,result.orders)
        path.frontier=integer(r.frontier,Math.min(path.span,result.orders))
        path.best=seq(r.best,3,path.frontier)
        if(r.mission){
          const m=record(r.mission)
          path.mission={stage:integer(m.stage,399),bags:seq(m.bags,19,5)}
          if(m.scents!==undefined)path.mission.scents=seq(m.scents,24,5)
          if(m.sewn!==undefined)path.mission.sewn=integer(m.sewn,25)
          if(m.stage>=200)path.mission=window.riverTrail.restore(m.stage,m)
        }
      }
    }
    if(v.bazaar?.sunny!==undefined){
      check(typeof v.bazaar.sunny==='boolean')
      if(v.bazaar.sunny)check(result.route?.frontier>=400&&result.bazaar?.sunny===true)
    }
    // 旧版带米兜的备份未导出路线。按当时的百关循环续单，避免半单落回最早十二关的配方。
    if(v.route===undefined&&(v.mido||v.dining))result.route={edition:3,span:100}
    if(v.challenge!==undefined){
      const c=record(v.challenge)
      const powers=list(c.powers,25).map(k=>{check(['','row','col','cross'].includes(k));return k})
      result.challenge={used:integer(c.used,100),stamps:integer(c.stamps,Number.MAX_SAFE_INTEGER),powers}
    }
    if (!result.home.level) check(!result.farm.plots[2] && !result.farm.guests.length)
    if (!legacy) {
      result.slow = flag(v.slow)
      result.fair = fairData(v.fair)
    } else check(v.slow === undefined)
    return result
  }
  function decode(text) {
    const raw = record(JSON.parse(text.replace(/^\uFEFF/, '')))
    if ('game' in raw || 'version' in raw || 'data' in raw) {
      check(raw.game === game && raw.version === version)
      return clean(raw.data)
    }
    return clean(raw)
  }

  const byId = id => document.getElementById(id)
  function summary(label, data) {
    const rows = [['铜钱',data.coins+' 文'], ['闯关交单',data.orders+' 份'], ['衣装',data.owned.length+' 套']]
    const shop = ['临街早铺','水巷食堂','月下庭院'][data.mido?.level || 0]
    const dining = shop+' · 堂食 '+Number(data.dining?.served || 0)+' 单 · 口碑 '+Number(data.dining?.stars || 0)+' 星'+(data.regulars?' · 印章 '+specials.total(data.regulars)+'/12':'')
    const h = data.home
    const home = h?.level ? '小家 '+Number(h.level)+' 级 · 家具 '+h.owned.length+' 件 · 邀客 '+Number(h.invites||0)+' 次' : '尚未建造小家'
    const f = data.farm || farmData()
    const pet = f.pet==='cat' ? '小猫' : f.pet==='dog' ? '小狗' : '未选伙伴'
    const farm = '已种 '+f.plots.filter(Boolean).length+' 块地 · '+pet
    return '<section class="bk-stats"><h3>'+label+'</h3><div>'+
      rows.map(([name,number]) => '<span>'+name+'<b>'+number+'</b></span>').join('')+
      '</div><small>'+dining+'<br>'+home+'<br>'+farm+'</small></section>'
  }
  const status = '<p id="bkMessage" role="status" aria-live="polite"></p>'
  function message(text, error = false) {
    const el = byId('bkMessage')
    el.textContent = text
    el.classList.toggle('bk-error',error)
  }
  function filename() {
    const d = new Date()
    const two = n => String(n).padStart(2,'0')
    return 'miban-'+d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+'-'+
      two(d.getHours())+two(d.getMinutes())+two(d.getSeconds())+'.json'
  }

  window.mipuBackup = function({s,popup,heading,main,tool,guide}) {
    const anchor = byId('pace') || document.querySelector('#page .options')
    if (!anchor || byId('openBackup')) return
    anchor.insertAdjacentHTML('afterend','<button id="openBackup" aria-haspopup="dialog">'+
      '<b>存档管理</b><small>导出备份 · 换机恢复</small><i aria-hidden="true">›</i></button>')
    const hints = document.querySelector('#page .muted')
    const limited = hints?.textContent.includes('限制')
    if (hints) hints.textContent = limited ? '本机存储受限，请及时导出备份。' : '进度自动保存在本机。换机或卸载前，请先导出备份。'
    byId('openBackup').onclick = manager

    function manager() {
      let closed = false
      popup(heading('存档管理')+summary('本机进度',s)+
        '<div class="bk-info"><p>'+(limited ? '本机存储受限，请及时导出备份。' :
          '进度自动保存在本机，不会同步到其他设备。卸载或清除数据前，请先导出。')+'</p>'+
        '<p>换机时，把备份文件传到新手机，在这里点「导入存档」，选择原来的 JSON 文件。</p></div>'+
        '<input id="bkFile" type="file" accept=".json,application/json" hidden>'+
        '<div class="buttons bk-buttons">'+main('bkExport','导出备份')+tool('bkImport','导入存档')+'</div>'+
        status+'<button class="bk-back" id="bkBack">返回设置</button>',()=>{closed=true})
      const file = byId('bkFile'), send = byId('bkExport'), receive = byId('bkImport')
      byId('bkBack').onclick = guide
      function busy(on) { send.disabled = receive.disabled = on }
      send.onclick = async () => {
        busy(true)
        try {
          const data = clean(s)
          const json = JSON.stringify({game, version, createdAt:new Date().toISOString(), data})
          // 字段名、资源名和 ISO 时间均为 ASCII，原生分享层接收 JSON 的 Base64。
          const ok = await window.mipuShare(filename(),'data:application/json;base64,'+btoa(json))
          if (!closed) message(ok === false ? '未导出备份，本机进度未变。' : '请在系统菜单中保存或发送备份文件。')
        } catch {
          if (!closed) message('无法导出备份，请稍后再试。',true)
        } finally { busy(false) }
      }
      receive.onclick = () => { file.value = ''; file.click() }
      file.onchange = async () => {
        const source = file.files[0]
        if (!source || closed) return
        if (source.size > maxBytes) return message('文件过大，请选择米铺导出的 JSON 备份。',true)
        busy(true)
        message('正在检查备份…')
        try {
          const incoming = decode(await source.text())
          if (!closed) confirmRestore(incoming)
        } catch {
          if (!closed) message('无法读取，请检查文件是否完整且为支持的米铺存档。',true)
        } finally { busy(false) }
      }
    }

    function confirmRestore(incoming) {
      const warning = s.home?.level && !incoming.home.level
        ? '这份备份里没有小家。恢复会清空房屋和家具，覆盖其他进度，无法撤销。'
        : '恢复后会覆盖本机全部进度，并重新打开米铺。此操作无法撤销。'
      popup(heading('确认恢复存档')+summary('本机进度',s)+summary('备份中的进度',incoming)+
        '<p class="bk-warning">'+warning+'</p>'+
        '<div class="buttons bk-buttons">'+tool('bkCancel','取消')+main('bkConfirm','覆盖并恢复')+'</div>'+status)
      byId('bkCancel').onclick = manager
      const apply = byId('bkConfirm')
      apply.onclick = () => {
        apply.disabled = true
        try {
          // 游戏内 save() 会吞掉存储异常，恢复须单独核验写入，再由游戏重启完成版本迁移。
          const json = JSON.stringify(incoming)
          const storage = window.mipuStorage || localStorage
          storage.setItem(store,json)
          check(storage.getItem(store) === json)
          // reload 前进店或送餐的旧定时器仍可能触发自动保存。只拦截旧页面对本存档的回写。
          window.mipuStorage = {
            getItem: key => storage.getItem(key),
            setItem(key, value) { if (key !== store) storage.setItem(key, value) }
          }
        } catch {
          apply.disabled = false
          return message('未能保存。请检查本机可用空间和存储权限后重试。',true)
        }
        message('已恢复，正在重新打开米铺…')
        location.reload()
      }
    }
  }
})()
