// @ts-nocheck
// Lógica original da página estática (renda, lançamentos, boletos, metas,
// simulador, download .xlsx/.csv), executada no navegador após a montagem.
export function initFinanceLogic(userId?: string) {
"use strict";
var CATEGORIES = ["Moradia","Alimentação","Transporte","Saúde","Contas da casa","Cartão e dívidas","Lazer","Compras","Educação","Outros"];
var state = {
  income: 0, save: 0,
  month: monthKey(new Date()),
  txs: [], bills: [], goals: [],
  limits: {},
  payday: 0, partnerName: "", debtMonthly: 0,
  onboarded: false, recurring: [],
  lastLaunchDate: "", streak: 0, bestStreak: 0, achievements: [], achievementsSeeded: false,
  updatedAt: 0,
  txQuery: "", txFilterCat: "", txFilterWho: "", fabType: "gasto",
  txType: "gasto", billType: "Boleto", billFilter: "pendentes",
  editingTx: null, editingBill: null, editingGoal: null, payingBill: null
};
var seq = 1;
/* ---------- salvar no navegador (localStorage) ---------- */
/* Na versão paga, cada conta tem sua própria chave. */
var STORAGE_KEY = userId ? "controle-financeiro-v1:" + userId : "controle-financeiro-v1";
function serializeState(){
  return JSON.stringify({
    income:state.income,save:state.save,month:state.month,
    txs:state.txs,bills:state.bills,goals:state.goals,limits:state.limits,
    payday:state.payday,partnerName:state.partnerName,debtMonthly:state.debtMonthly,
    onboarded:state.onboarded,recurring:state.recurring,
    lastLaunchDate:state.lastLaunchDate,streak:state.streak,bestStreak:state.bestStreak,
    achievements:state.achievements,achievementsSeeded:state.achievementsSeeded,
    updatedAt:state.updatedAt
  });
}
/* Último JSON salvo/conhecido. render() chama saveState() o tempo todo;
   só carimba updatedAt e sobe para a nuvem quando algo mudou de verdade.
   Sem isso, abrir o app num aparelho vazio marcava o vazio como "mais
   novo" e apagava os dados da nuvem. */
var lastSerialized=null;
function saveState(){
  try{
    var json=serializeState();
    if(json===lastSerialized) return;
    /* Mudou de verdade: carimba e salva. A comparação ignora o próprio
       carimbo para não entrar em loop. */
    var prev=lastSerialized;
    state.updatedAt=Date.now();
    json=serializeState();
    if(prev!==null){
      try{
        var a=JSON.parse(prev), b=JSON.parse(json);
        delete a.updatedAt; delete b.updatedAt;
        if(JSON.stringify(a)===JSON.stringify(b)){ lastSerialized=json; return; }
      }catch(e){}
    }
    lastSerialized=json;
    localStorage.setItem(STORAGE_KEY,json);
    try{
      var cloud = typeof window!=="undefined" ? (window as any).__cfCloudSave : null;
      if(cloud) cloud(json);
    }catch(e){}
  }catch(e){}
}
function applyData(d){
    if(!d||typeof d!=="object") return false;
    if(typeof d.income==="number") state.income=d.income;
    if(typeof d.save==="number") state.save=d.save;
    if(typeof d.month==="string"&&/^\d{4}-\d{2}$/.test(d.month)) state.month=d.month;
    if(Array.isArray(d.txs)) state.txs=d.txs;
    if(Array.isArray(d.bills)) state.bills=d.bills;
    if(Array.isArray(d.goals)) state.goals=d.goals;
    if(d.limits&&typeof d.limits==="object") state.limits=d.limits;
    if(typeof d.payday==="number"&&d.payday>=1&&d.payday<=31) state.payday=Math.round(d.payday);
    if(typeof d.partnerName==="string") state.partnerName=d.partnerName.slice(0,30);
    if(typeof d.debtMonthly==="number"&&d.debtMonthly>0) state.debtMonthly=d.debtMonthly;
    if(d.onboarded===true) state.onboarded=true;
    if(Array.isArray(d.recurring)) state.recurring=d.recurring;
    if(typeof d.lastLaunchDate==="string") state.lastLaunchDate=d.lastLaunchDate;
    if(typeof d.streak==="number"&&d.streak>=0) state.streak=Math.round(d.streak);
    if(typeof d.bestStreak==="number"&&d.bestStreak>=0) state.bestStreak=Math.round(d.bestStreak);
    if(Array.isArray(d.achievements)) state.achievements=d.achievements.filter(function(x){return typeof x==="string";});
    if(d.achievementsSeeded===true) state.achievementsSeeded=true;
    if(typeof d.updatedAt==="number"&&d.updatedAt>0) state.updatedAt=d.updatedAt;
    var max=0;
    state.txs.concat(state.bills,state.goals,state.recurring).forEach(function(it){
      var m=/^id(\d+)_/.exec(String(it&&it.id||""));
      if(m&&+m[1]>max) max=+m[1];
    });
    seq=max+1;
    return true;
}
function loadSaved(){
  try{
    var raw=localStorage.getItem(STORAGE_KEY);
    if(raw) applyData(JSON.parse(raw));
  }catch(e){}
  /* Linha de base: o que foi carregado não é "mudança" e não sobe
     para a nuvem só por abrir o app. */
  try{ lastSerialized=serializeState(); }catch(e){}
}
/* ---------- receber dados por link (#dados=...) ---------- */
/* O bot do WhatsApp / o Muse gera um link com os dados da pessoa; quem */
/* abre o link entra no site com tudo já lançado e calculado. */
function b64urlEncode(str){
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function b64urlDecode(str){
  try{
    var s=str.replace(/-/g,"+").replace(/_/g,"/");
    while(s.length%4) s+="=";
    return decodeURIComponent(escape(atob(s)));
  }catch(e){ return null; }
}
function dataLink(){
  var data={income:state.income,save:state.save,month:state.month,txs:state.txs,bills:state.bills,goals:state.goals,limits:state.limits,payday:state.payday,partnerName:state.partnerName,debtMonthly:state.debtMonthly,recurring:state.recurring};
  return window.location.origin+window.location.pathname+"#dados="+b64urlEncode(JSON.stringify(data));
}
function loadFromLink(){
  try{
    var h=window.location.hash||"";
    if(h.indexOf("#dados=")!==0) return false;
    var json=b64urlDecode(h.slice(7));
    if(!json) return false;
    var d=JSON.parse(json);
    if(!d||typeof d!=="object") return false;
    if(typeof d.income==="number") state.income=d.income;
    if(typeof d.save==="number") state.save=d.save;
    if(typeof d.month==="string"&&/^\d{4}-\d{2}$/.test(d.month)) state.month=d.month;
    if(Array.isArray(d.txs)) state.txs=d.txs;
    if(Array.isArray(d.bills)) state.bills=d.bills;
    if(Array.isArray(d.goals)) state.goals=d.goals;
    if(d.limits&&typeof d.limits==="object") state.limits=d.limits;
    if(typeof d.payday==="number"&&d.payday>=1&&d.payday<=31) state.payday=Math.round(d.payday);
    if(typeof d.partnerName==="string") state.partnerName=d.partnerName.slice(0,30);
    if(typeof d.debtMonthly==="number"&&d.debtMonthly>0) state.debtMonthly=d.debtMonthly;
    if(Array.isArray(d.recurring)) state.recurring=d.recurring;
    var max=0;
    state.txs.concat(state.bills,state.goals,state.recurring).forEach(function(it){
      var m=/^id(\d+)_/.exec(String(it&&it.id||""));
      if(m&&+m[1]>max) max=+m[1];
    });
    seq=max+1;
    saveState();
    if(window.history&&window.history.replaceState) window.history.replaceState(null,"",window.location.pathname+window.location.search);
    toast("Dados recebidos! Tudo já lançado e calculado.");
    return true;
  }catch(e){ return false; }
}
loadSaved();
var cameFromLink=loadFromLink();
function uid(){ return "id" + (seq++) + "_" + Date.now(); }
function $(id){ return document.getElementById(id); }
var fmt = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
function money(v){ return fmt.format(isFinite(v)?v:0); }
function num(el){ var v = parseFloat(String(el.value).replace(",",".")); return isFinite(v)&&v>0?v:0; }
function pad(n){ return (n<10?"0":"")+n; }
function dateKey(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function monthKey(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1); }
function parseDate(s){ if(!s) return null; var p=s.split("-"); return new Date(+p[0],+p[1]-1,+p[2]); }
function fmtDate(s){ var d=parseDate(s); if(!d) return ""; return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear(); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
var reducedMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function animateMoney(el,to){
  if(!el) return;
  var from=(typeof el._display==="number"?el._display:0);
  if(reducedMotion||from===to){ el._display=to; el.textContent=money(to); return; }
  if(el._raf) cancelAnimationFrame(el._raf);
  var start=null;
  function step(ts){
    if(!start) start=ts;
    var p=Math.min(1,(ts-start)/380), e=1-Math.pow(1-p,3);
    el._display=from+(to-from)*e;
    el.textContent=money(el._display);
    if(p<1) el._raf=requestAnimationFrame(step);
    else { el._display=to; el.textContent=money(to); el._raf=null; }
  }
  el._raf=requestAnimationFrame(step);
}
var seenItems={};
function popClass(id){ if(seenItems[id]) return ""; seenItems[id]=true; return " pop-in"; }
var toastQueue=[],toastBusy=false;
function toast(msg){
  toastQueue.push(msg);
  if(toastBusy) return;
  toastBusy=true;
  (function next(){
    var t=$("toast"),m=toastQueue.shift();
    if(m===undefined){ toastBusy=false; t.classList.remove("show"); return; }
    t.textContent=m; t.classList.add("show");
    setTimeout(next,2400);
  })();
}

/* ---------- calculations ---------- */
function monthRange(){
  var p=state.month.split("-"), y=+p[0], m=+p[1]-1;
  return { start:new Date(y,m,1), end:new Date(y,m+1,0), days:new Date(y,m+1,0).getDate() };
}
function inMonth(dateStr){
  return dateStr && dateStr.slice(0,7)===state.month;
}
function calc(){
  var range=monthRange(), today=new Date(); today.setHours(0,0,0,0);
  var extra=0, spent=0;
  state.txs.forEach(function(t){
    if(!inMonth(t.date)) return;
    if(t.type==="receita") extra+=t.value; else spent+=t.value;
  });
  var incomeTotal=state.income+extra;
  var pending=0, pendingCount=0, overdue=0, overdueCount=0, paidMonth=0, paidCount=0;
  state.bills.forEach(function(b){
    if(b.status==="pendente"){
      var due=parseDate(b.due);
      if(due && due<=range.end){ pending+=b.value; pendingCount++; }
      if(due && due<today){ overdue+=b.value; overdueCount++; }
    } else if(inMonth(b.paidDate)){ paidMonth+=b.value; paidCount++; }
  });
  var free=incomeTotal-state.save-spent-pending;
  var spendable=incomeTotal-state.save;
  var used=spent+pending;
  var divisor, perDayLabel;
  if(monthKey(today)===state.month){
    divisor=range.days-today.getDate()+1;
    perDayLabel="Pode gastar hoje";
  } else if(range.start>today){
    divisor=range.days; perDayLabel="Pode gastar por dia";
  } else {
    divisor=1; perDayLabel="Sobra livre do mês";
  }
  return {extra:extra,spent:spent,incomeTotal:incomeTotal,pending:pending,pendingCount:pendingCount,
    overdue:overdue,overdueCount:overdueCount,paidMonth:paidMonth,paidCount:paidCount,
    free:free,spendable:spendable,used:used,divisor:divisor,perDay:free/divisor,perDayLabel:perDayLabel,range:range};
}

/* ---------- render ---------- */
function render(){
  saveState();
  var c=calc();
  $("perDayLabel").textContent=c.perDayLabel;
  var big=$("perDay"); animateMoney(big,c.perDay);
  big.classList.toggle("neg",c.perDay<0);
  if(c.incomeTotal<=0){
    $("heroExplain").textContent="Preencha sua renda em “Meu mês” para ver quanto pode gastar por dia.";
  } else if(c.free<0){
    $("heroExplain").textContent="Atenção: gastos, contas a pagar e a meta de economia passam da renda em "+money(-c.free)+". Reduza algum gasto ou ajuste a meta de guardar.";
  } else {
    $("heroExplain").textContent="Sobra livre de "+money(c.free)+" no mês, dividida por "+c.divisor+(c.divisor===1?" dia":" dias")+". Já foram descontados os gastos, as contas a pagar e os "+money(state.save)+" que você quer guardar.";
  }
  var pct=c.spendable>0?Math.min(100,(c.used/c.spendable)*100):(c.used>0?100:0);
  var bar=$("budgetBar"); bar.style.width=pct+"%"; bar.classList.toggle("over",c.spendable>0&&c.used>c.spendable);
  $("budgetText").textContent=c.spendable>0
    ? "Usado "+money(c.used)+" de "+money(c.spendable)+" disponíveis para gastar ("+pct.toFixed(0)+"%)."
    : (c.used>0?"Você já tem "+money(c.used)+" em gastos e contas, mas ainda não informou a renda.":"Nenhum valor lançado ainda.");
  animateMoney($("statIncome"),c.incomeTotal);
  $("statIncomeSub").textContent=c.extra>0?"renda base "+money(state.income)+" + extras "+money(c.extra):"renda base + extras";
  animateMoney($("statSpent"),c.spent);
  animateMoney($("statPending"),c.pending);
  $("statPendingSub").textContent=c.pendingCount===0?"boletos, contas e dívidas":c.pendingCount+(c.pendingCount===1?" conta pendente":" contas pendentes")+(c.overdue>0?", "+money(c.overdue)+" vencido":"");
  animateMoney($("statSave"),state.save);
  var freeEl=$("statFree"); animateMoney(freeEl,c.free);
  freeEl.className="v "+(c.free<0?"red":(c.free>0?"green":""));
  $("saveHint").textContent=state.income>0&&state.save>0
    ? "Isso é "+((state.save/state.income)*100).toFixed(0)+"% da sua renda base, reservado antes do cálculo."
    : "Esse valor é reservado antes de calcular o que pode gastar.";
  animateMoney($("billPendingTotal"),c.pending);
  $("billPendingCount").textContent=c.pendingCount===0?"nenhuma conta pendente neste mês":c.pendingCount+(c.pendingCount===1?" conta a pagar":" contas a pagar");
  animateMoney($("billOverdueTotal"),c.overdue);
  $("billOverdueCount").textContent=c.overdueCount===0?"nada vencido":c.overdueCount+(c.overdueCount===1?" conta vencida":" contas vencidas");
  animateMoney($("billPaidTotal"),c.paidMonth);
  $("billPaidCount").textContent=c.paidCount===0?"nenhum pagamento confirmado":c.paidCount+(c.paidCount===1?" pagamento confirmado":" pagamentos confirmados");
  renderTxs(); renderBills(); renderCats(c); renderGoals(); renderSim(); renderExtras(c);
}

function renderTxs(){
  var list=$("txList");
  var monthItems=state.txs.filter(function(t){return inMonth(t.date);});
  var q=state.txQuery.trim().toLowerCase();
  var items=monthItems.filter(function(t){
    if(q&&t.desc.toLowerCase().indexOf(q)<0) return false;
    if(state.txFilterCat==="receita"&&t.type!=="receita") return false;
    if(state.txFilterCat&&state.txFilterCat!=="receita"&&(t.type!=="gasto"||t.category!==state.txFilterCat)) return false;
    if(state.txFilterWho&&((t.who||"Eu")!==state.txFilterWho)) return false;
    return true;
  }).sort(function(a,b){return b.date.localeCompare(a.date);});
  var summary=$("txFilterSummary");
  if(summary){
    if(q||state.txFilterCat||state.txFilterWho){
      var total=items.reduce(function(sum,t){return sum+(t.type==="receita"?t.value:-t.value);},0);
      summary.innerHTML=items.length+(items.length===1?" lançamento encontrado":" lançamentos encontrados")+
        " · saldo do filtro: <strong>"+money(total)+"</strong>";
      summary.hidden=false;
    } else summary.hidden=true;
  }
  if(!items.length){
    list.innerHTML=monthItems.length
      ? '<div class="empty">Nada encontrado com essa busca/filtro.<br>Limpe a busca para ver todos os lançamentos do mês.</div>'
      : '<div class="empty">Nenhum lançamento neste mês ainda.<br>Adicione seu primeiro gasto ou receita extra ao lado — ou toque no botão “+ Lançar”.</div>';
    return;
  }
  list.innerHTML=items.map(function(t){
    var isRec=t.type==="receita";
    return '<div class="item'+popClass(t.id)+'"><div class="item-main"><div class="item-title">'+esc(t.desc)+'</div>'+
      '<div class="item-meta"><span class="chip">'+(isRec?"Receita extra":esc(t.category))+'</span>'+(t.recurringId?'<span class="chip recurring">recorrente</span>':'')+fmtDate(t.date)+(t.fromBill?' · pagamento de conta':'')+(t.who&&t.who!=="Eu"?' · lançado por '+esc(t.who):'')+'</div></div>'+
      '<div class="item-right"><div class="item-amount" style="color:'+(isRec?"var(--green)":"var(--red)")+'">'+(isRec?"+":"−")+" "+money(t.value)+'</div>'+
      '<div class="actions"><button class="btn secondary small" data-edit-tx="'+t.id+'">Editar</button>'+
      '<button class="btn danger small" data-del-tx="'+t.id+'">Apagar</button></div></div></div>';
  }).join("");
}

function billChip(b){
  if(b.status==="paga") return '<span class="chip paid">Paga em '+fmtDate(b.paidDate)+'</span>';
  var today=new Date(); today.setHours(0,0,0,0);
  var due=parseDate(b.due), diff=Math.round((due-today)/86400000);
  if(diff<0) return '<span class="chip overdue">Vencida há '+(-diff)+(-diff===1?" dia":" dias")+'</span>';
  if(diff===0) return '<span class="chip soon">Vence hoje</span>';
  if(diff<=5) return '<span class="chip soon">Vence em '+diff+(diff===1?" dia":" dias")+'</span>';
  return '<span class="chip">A vencer</span>';
}
function renderBills(){
  var list=$("billList");
  var items=state.bills.filter(function(b){
    if(state.billFilter==="pendentes") return b.status==="pendente";
    if(state.billFilter==="pagas") return b.status==="paga";
    return true;
  }).sort(function(a,b){
    if(a.status!==b.status) return a.status==="pendente"?-1:1;
    return (a.due||"").localeCompare(b.due||"");
  });
  if(!items.length){
    var msg=state.billFilter==="pagas"?"Nenhuma conta paga ainda. Quando confirmar um pagamento, ele aparece aqui."
      :state.billFilter==="todas"?"Nenhuma conta cadastrada ainda. Adicione um boleto, conta ou pessoa ao lado."
      :"Nenhuma conta pendente. Cadastre boletos, contas e dívidas ao lado para não perder nenhum vencimento.";
    list.innerHTML='<div class="empty">'+msg+'</div>';
    return;
  }
  list.innerHTML=items.map(function(b){
    var typeLabel=b.type==="Pessoa"?"Devo para":b.type;
    var actions=b.status==="pendente"
      ? '<button class="btn small" data-pay-bill="'+b.id+'">Confirmar pagamento</button>'+
        '<button class="btn secondary small" data-edit-bill="'+b.id+'">Editar</button>'+
        '<button class="btn danger small" data-del-bill="'+b.id+'">Apagar</button>'
      : '<button class="btn secondary small" data-undo-bill="'+b.id+'">Desfazer pagamento</button>'+
        '<button class="btn danger small" data-del-bill="'+b.id+'">Apagar</button>';
    return '<div class="item'+popClass(b.id)+'"><div class="item-main"><div class="item-title">'+esc(b.name)+'</div>'+
      '<div class="item-meta">'+billChip(b)+'<span class="chip">'+esc(typeLabel)+'</span><span class="chip">'+esc(b.category)+'</span><br>Vencimento: '+fmtDate(b.due)+'</div></div>'+
      '<div class="item-right"><div class="item-amount">'+money(b.value)+'</div>'+
      '<div class="actions">'+actions+'</div></div></div>';
  }).join("");
}

function catTotals(c){
  var totals={};
  CATEGORIES.forEach(function(cat){totals[cat]=0;});
  state.txs.forEach(function(t){ if(t.type==="gasto"&&inMonth(t.date)) totals[t.category]=(totals[t.category]||0)+t.value; });
  state.bills.forEach(function(b){
    if(b.status!=="pendente") return;
    var due=parseDate(b.due);
    if(due&&due<=c.range.end) totals[b.category]=(totals[b.category]||0)+b.value;
  });
  return totals;
}
function renderCats(c){
  var totals=catTotals(c);
  var rows=CATEGORIES.map(function(cat){return {cat:cat,total:totals[cat]||0,limit:state.limits[cat]||0};})
    .sort(function(a,b){return b.total-a.total;});
  $("catList").innerHTML=rows.map(function(r){
    var pct=r.limit>0?Math.min(100,(r.total/r.limit)*100):(r.total>0?100:0);
    var over=r.limit>0&&r.total>r.limit;
    var status=r.limit>0
      ? (over?"passou do limite em "+money(r.total-r.limit):"faltam "+money(r.limit-r.total)+" do limite")
      : "sem limite definido";
    return '<div class="cat-row"><div class="cat-top"><div><strong>'+esc(r.cat)+'</strong> <span style="color:var(--muted);font-size:13px">· '+status+'</span></div>'+
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="font-family:\'IBM Plex Mono\',monospace;font-weight:600">'+money(r.total)+'</span>'+
      '<label style="font-size:12px;color:var(--muted);font-weight:700">Limite R$ <input class="limit-input" type="number" min="0" step="0.01" inputmode="decimal" data-limit="'+esc(r.cat)+'" value="'+(r.limit||"")+'" placeholder="sem limite" aria-label="Limite mensal de '+esc(r.cat)+'"></label></div></div>'+
      '<div class="cat-bar"><div class="'+(over?"over":"")+'" style="width:'+pct+'%"></div></div></div>';
  }).join("");
}

function renderGoals(){
  var list=$("goalList");
  if(!state.goals.length){
    list.innerHTML='<div class="empty">Nenhuma meta ainda.<br>Crie a primeira ao lado — reserva de emergência é um bom começo.</div>';
    return;
  }
  var today=new Date(); today.setHours(0,0,0,0);
  list.innerHTML=state.goals.map(function(g){
    var pct=g.target>0?Math.min(100,(g.saved/g.target)*100):0;
    var remaining=Math.max(0,g.target-g.saved);
    var note;
    if(remaining<=0) note="Meta alcançada. Parabéns!";
    else if(g.deadline){
      var dl=parseDate(g.deadline);
      var months=(dl.getFullYear()-today.getFullYear())*12+(dl.getMonth()-today.getMonth())+(dl.getDate()>=today.getDate()?0:0);
      if(dl<=today) note="Prazo vencido — faltam "+money(remaining)+".";
      else{
        var m=Math.max(1,months);
        note="Faltam "+money(remaining)+" até "+fmtDate(g.deadline)+" — guarde cerca de "+money(remaining/m)+" por mês.";
      }
    } else note="Faltam "+money(remaining)+".";
    return '<div class="item'+popClass(g.id)+'" style="display:block"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">'+
      '<div class="item-title">'+esc(g.name)+'</div><div class="item-amount">'+money(g.saved)+' <span style="color:var(--muted);font-size:13px">de '+money(g.target)+'</span></div></div>'+
      '<div class="goal-bar"><div style="width:'+pct+'%"></div></div>'+
      '<div class="item-meta">'+pct.toFixed(0)+'% concluído · '+note+'</div>'+
      '<div class="actions" style="justify-content:flex-start;margin-top:10px">'+
      '<button class="btn secondary small" data-edit-goal="'+g.id+'">Editar</button>'+
      '<button class="btn danger small" data-del-goal="'+g.id+'">Apagar</button></div></div>';
  }).join("");
}

function irRate(months){
  if(months<=6) return 0.225;
  if(months<=12) return 0.20;
  if(months<=24) return 0.175;
  return 0.15;
}
function simulate(annualRate,initial,monthly,months,taxed){
  var r=Math.pow(1+annualRate,1/12)-1;
  var fv=r===0?initial+monthly*months:initial*Math.pow(1+r,months)+monthly*((Math.pow(1+r,months)-1)/r);
  var invested=initial+monthly*months;
  var gain=Math.max(0,fv-invested);
  var tax=taxed?gain*irRate(months):0;
  return {invested:invested,gain:gain-tax,final:fv-tax,tax:tax};
}
function simOptions(){
  var initial=num($("simInitial")), monthly=num($("simMonthly"));
  var months=Math.max(1,Math.min(600,parseInt($("simMonths").value,10)||1));
  var cdi=num($("simCdi"))/100, selic=num($("simSelic"))/100;
  var options=[
    {name:"Poupança (aprox., sem TR)",rate:Math.pow(1.005,12)-1,taxed:false},
    {name:"CDB a 100% do CDI",rate:cdi,taxed:true},
    {name:"Tesouro Selic",rate:selic,taxed:true},
    {name:"LCI/LCA a 95% do CDI (isenta)",rate:cdi*0.95,taxed:false}
  ].map(function(o){ o.result=simulate(o.rate,initial,monthly,months,o.taxed); return o; });
  return {initial:initial,monthly:monthly,months:months,cdi:cdi,selic:selic,options:options};
}
function renderSim(){
  var sim=simOptions(), initial=sim.initial, monthly=sim.monthly, options=sim.options;
  var best=Math.max.apply(null,options.map(function(o){return o.result.final;}));
  $("simBody").innerHTML=options.map(function(o){
    var isBest=o.result.final===best&&(initial>0||monthly>0);
    return '<tr class="'+(isBest?"best":"")+'"><td><strong>'+esc(o.name)+'</strong>'+(isBest?' <span class="best-tag">maior valor final</span>':"")+'</td>'+
      '<td class="num" data-label="Taxa ao ano">'+(o.rate*100).toFixed(2).replace(".",",")+'%</td>'+
      '<td class="num" data-label="Investido">'+money(o.result.invested)+'</td>'+
      '<td class="num" data-label="Rendimento líquido">'+money(o.result.gain)+'</td>'+
      '<td class="num" data-label="Valor final"><strong>'+money(o.result.final)+'</strong></td></tr>';
  }).join("");
}

/* ---------- setup ---------- */
function fillCategories(sel){
  sel.innerHTML=CATEGORIES.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("");
}
fillCategories($("txCat")); fillCategories($("billCat"));
$("monthInput").value=state.month;
if(state.income>0) $("incomeInput").value=state.income;
if(state.save>0) $("saveInput").value=state.save;
var todayKey=dateKey(new Date());
$("txDate").value=todayKey; $("billDue").value=todayKey; $("payDate").value=todayKey;

$("monthInput").addEventListener("change",function(){
  if(this.value){ state.month=this.value; render(); }
});
$("incomeInput").addEventListener("input",function(){ state.income=num(this); render(); });
$("saveInput").addEventListener("input",function(){ state.save=num(this); render(); });

/* transactions */
function setTxType(type){
  state.txType=type;
  $("txTypeGasto").setAttribute("aria-pressed",type==="gasto"?"true":"false");
  $("txTypeReceita").setAttribute("aria-pressed",type==="receita"?"true":"false");
  $("txCatWrap").style.display=type==="gasto"?"":"none";
  $("txSubmit").textContent=state.editingTx?"Salvar alterações":(type==="gasto"?"Adicionar gasto":"Adicionar receita");
}
$("txTypeGasto").addEventListener("click",function(){setTxType("gasto");});
$("txTypeReceita").addEventListener("click",function(){setTxType("receita");});
$("txForm").addEventListener("submit",function(e){
  e.preventDefault();
  var data={type:state.txType,desc:$("txDesc").value.trim(),value:num($("txValue")),
    date:$("txDate").value,category:state.txType==="gasto"?$("txCat").value:"Outros",
    who:($("txWho")&&$("txWho").value)||"Eu"};
  if(!data.desc||data.value<=0||!data.date) return;
  if(state.editingTx){
    var t=state.txs.find(function(x){return x.id===state.editingTx;});
    if(t){ Object.assign(t,data); syncBillFromTx(t); }
    toast("Lançamento atualizado.");
  } else {
    data.id=uid(); data.fromBill=null; state.txs.push(data);
    maybeCreateRecurring(data);
    noteLaunch();
    toast(data.type==="gasto"?"Gasto adicionado.":"Receita adicionada.");
  }
  resetTxForm(); render();
});
function resetTxForm(){
  state.editingTx=null; $("txForm").reset(); $("txDate").value=todayKey;
  $("txCancelEdit").hidden=true; setTxType(state.txType);
}
$("txCancelEdit").addEventListener("click",resetTxForm);
function syncBillFromTx(t){
  if(!t.fromBill) return;
  var b=state.bills.find(function(x){return x.id===t.fromBill;});
  if(b){ b.value=t.value; b.paidDate=t.date; }
}

/* bills */
var billLabels={Boleto:["Nome do boleto","Adicionar boleto"],Conta:["Nome da conta","Adicionar conta"],Pessoa:["Nome da pessoa","Adicionar dívida"]};
function setBillType(type){
  state.billType=type;
  document.querySelectorAll("[data-billtype]").forEach(function(b){
    b.setAttribute("aria-pressed",b.getAttribute("data-billtype")===type?"true":"false");
  });
  $("billNameLabel").textContent=billLabels[type][0];
  $("billSubmit").textContent=state.editingBill?"Salvar alterações":billLabels[type][1];
}
document.querySelectorAll("[data-billtype]").forEach(function(b){
  b.addEventListener("click",function(){setBillType(b.getAttribute("data-billtype"));});
});
$("billForm").addEventListener("submit",function(e){
  e.preventDefault();
  var data={type:state.billType,name:$("billName").value.trim(),value:num($("billValue")),
    due:$("billDue").value,category:$("billCat").value};
  if(!data.name||data.value<=0||!data.due) return;
  if(state.editingBill){
    var b=state.bills.find(function(x){return x.id===state.editingBill;});
    if(b) Object.assign(b,data);
    toast("Conta atualizada.");
  } else {
    data.id=uid(); data.status="pendente"; data.paidDate=null; state.bills.push(data);
    state.billFilter="pendentes"; syncBillFilter();
    toast(data.type==="Pessoa"?"Dívida adicionada.":data.type+" adicionado.");
  }
  resetBillForm(); render();
});
function resetBillForm(){
  state.editingBill=null; $("billForm").reset(); $("billDue").value=todayKey;
  $("billCancelEdit").hidden=true; setBillType(state.billType);
}
$("billCancelEdit").addEventListener("click",resetBillForm);
function syncBillFilter(){
  document.querySelectorAll("[data-billfilter]").forEach(function(b){
    b.setAttribute("aria-pressed",b.getAttribute("data-billfilter")===state.billFilter?"true":"false");
  });
}
document.querySelectorAll("[data-billfilter]").forEach(function(b){
  b.addEventListener("click",function(){ state.billFilter=b.getAttribute("data-billfilter"); syncBillFilter(); renderBills(); });
});

/* pay modal */
function openPay(id){
  var b=state.bills.find(function(x){return x.id===id;});
  if(!b) return;
  state.payingBill=id;
  $("payDesc").textContent="Você está confirmando o pagamento de "+money(b.value)+" — "+b.name+" (vencimento "+fmtDate(b.due)+"). Ele sai das contas pendentes e entra como gasto lançado na data escolhida.";
  $("payDate").value=todayKey;
  $("payModal").classList.add("open");
  $("payDate").focus();
}
function closePay(){ state.payingBill=null; $("payModal").classList.remove("open"); }
$("payCancel").addEventListener("click",closePay);
$("payModal").addEventListener("click",function(e){ if(e.target===this) closePay(); });
$("payForm").addEventListener("submit",function(e){
  e.preventDefault();
  var b=state.bills.find(function(x){return x.id===state.payingBill;});
  if(!b){ closePay(); return; }
  b.status="paga"; b.paidDate=$("payDate").value||todayKey;
  state.txs.push({id:uid(),type:"gasto",desc:b.name,value:b.value,date:b.paidDate,category:b.category,fromBill:b.id,who:"Eu"});
  noteLaunch();
  closePay(); render();
  toast("Pagamento confirmado: "+b.name+".");
});

/* goals */
$("goalForm").addEventListener("submit",function(e){
  e.preventDefault();
  var data={name:$("goalName").value.trim(),target:num($("goalTarget")),saved:num($("goalSaved")),deadline:$("goalDeadline").value||null};
  if(!data.name||data.target<=0) return;
  if(state.editingGoal){
    var g=state.goals.find(function(x){return x.id===state.editingGoal;});
    if(g) Object.assign(g,data);
    toast("Meta atualizada.");
  } else { data.id=uid(); state.goals.push(data); toast("Meta adicionada."); }
  resetGoalForm(); render();
});
function resetGoalForm(){
  state.editingGoal=null; $("goalForm").reset();
  $("goalCancelEdit").hidden=true; $("goalSubmit").textContent="Adicionar meta";
}
$("goalCancelEdit").addEventListener("click",resetGoalForm);

/* list actions (event delegation) */
document.addEventListener("click",function(e){
  var el=e.target.closest("[data-edit-tx],[data-del-tx],[data-pay-bill],[data-edit-bill],[data-del-bill],[data-undo-bill],[data-edit-goal],[data-del-goal]");
  if(!el) return;
  var id;
  if(el.hasAttribute("data-edit-tx")){
    id=el.getAttribute("data-edit-tx");
    var t=state.txs.find(function(x){return x.id===id;}); if(!t) return;
    state.editingTx=id; setTxType(t.type);
    $("txDesc").value=t.desc; $("txValue").value=t.value; $("txDate").value=t.date; $("txCat").value=t.category;
    if($("txWho")) $("txWho").value=(t.who==="Eu"||t.who===state.partnerName)?t.who:"Eu";
    $("txCancelEdit").hidden=false; $("txSubmit").textContent="Salvar alterações";
    $("txDesc").focus(); $("lancamentos").scrollIntoView({behavior:"smooth"});
  } else if(el.hasAttribute("data-del-tx")){
    id=el.getAttribute("data-del-tx");
    var tx=state.txs.find(function(x){return x.id===id;});
    if(tx&&!window.confirm("Apagar o lançamento “"+tx.desc+"” de "+money(tx.value)+"?")) return;
    state.txs=state.txs.filter(function(x){return x.id!==id;});
    if(tx&&tx.fromBill){
      var b=state.bills.find(function(x){return x.id===tx.fromBill;});
      if(b){ b.status="pendente"; b.paidDate=null; }
    }
    if(state.editingTx===id) resetTxForm();
    render(); toast("Lançamento apagado.");
  } else if(el.hasAttribute("data-pay-bill")){
    openPay(el.getAttribute("data-pay-bill"));
  } else if(el.hasAttribute("data-edit-bill")){
    id=el.getAttribute("data-edit-bill");
    var bill=state.bills.find(function(x){return x.id===id;}); if(!bill) return;
    state.editingBill=id; setBillType(bill.type);
    $("billName").value=bill.name; $("billValue").value=bill.value; $("billDue").value=bill.due; $("billCat").value=bill.category;
    $("billCancelEdit").hidden=false; $("billSubmit").textContent="Salvar alterações";
    $("billName").focus(); $("boletos").scrollIntoView({behavior:"smooth"});
  } else if(el.hasAttribute("data-del-bill")){
    id=el.getAttribute("data-del-bill");
    state.bills=state.bills.filter(function(x){return x.id!==id;});
    state.txs=state.txs.filter(function(x){return x.fromBill!==id;});
    if(state.editingBill===id) resetBillForm();
    render(); toast("Conta apagada.");
  } else if(el.hasAttribute("data-undo-bill")){
    id=el.getAttribute("data-undo-bill");
    var ub=state.bills.find(function(x){return x.id===id;}); if(!ub) return;
    ub.status="pendente"; ub.paidDate=null;
    state.txs=state.txs.filter(function(x){return x.fromBill!==id;});
    render(); toast("Pagamento desfeito: "+ub.name+" voltou para pendentes.");
  } else if(el.hasAttribute("data-edit-goal")){
    id=el.getAttribute("data-edit-goal");
    var g=state.goals.find(function(x){return x.id===id;}); if(!g) return;
    state.editingGoal=id;
    $("goalName").value=g.name; $("goalTarget").value=g.target; $("goalSaved").value=g.saved||""; $("goalDeadline").value=g.deadline||"";
    $("goalCancelEdit").hidden=false; $("goalSubmit").textContent="Salvar alterações";
    $("goalName").focus(); $("metas").scrollIntoView({behavior:"smooth"});
  } else if(el.hasAttribute("data-del-goal")){
    id=el.getAttribute("data-del-goal");
    state.goals=state.goals.filter(function(x){return x.id!==id;});
    if(state.editingGoal===id) resetGoalForm();
    render(); toast("Meta apagada.");
  }
});
document.addEventListener("input",function(e){
  var el=e.target.closest("[data-limit]");
  if(el){ state.limits[el.getAttribute("data-limit")]=num(el); }
});
document.addEventListener("change",function(e){
  if(e.target.closest("[data-limit]")) render();
});
["simInitial","simMonthly","simMonths","simCdi","simSelic"].forEach(function(id){
  $(id).addEventListener("input",renderSim);
});

/* ---------- Excel (.xlsx) export ---------- */
// xlsx-writer-start
function xmlEsc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function colName(n){ var s=""; n++; while(n>0){ var m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s; }
function excelDate(iso){
  if(!iso) return null;
  var p=String(iso).split("-");
  if(p.length!==3) return null;
  return Date.UTC(+p[0],+p[1]-1,+p[2])/86400000+25569;
}
var XLSX_STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
'<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00;[Red]-&quot;R$&quot; #,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts>'+
'<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font>'+
'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'+
'<font><b/><sz val="16"/><color rgb="FF073D2E"/><name val="Calibri"/></font>'+
'<font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'+
'<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
'<fill><patternFill patternType="solid"><fgColor rgb="FF0B6B4F"/><bgColor rgb="FF0B6B4F"/></patternFill></fill></fills>'+
'<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'+
'<border><left style="thin"><color rgb="FFD9E2DA"/></left><right style="thin"><color rgb="FFD9E2DA"/></right>'+
'<top style="thin"><color rgb="FFD9E2DA"/></top><bottom style="thin"><color rgb="FFD9E2DA"/></bottom><diagonal/></border></borders>'+
'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
'<cellXfs count="10">'+
'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'+
'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'+
'<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
'<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
'<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'+
'<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'+
'<xf numFmtId="9" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
'<xf numFmtId="164" fontId="3" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>'+
'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'+
'<xf numFmtId="10" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function xlsxCellXml(cell,ref){
  if(cell===null||cell===undefined||cell==="") return "";
  if(typeof cell==="string") cell={v:cell,s:8};
  if(typeof cell==="number") cell={v:cell,s:8};
  var s=cell.s||0;
  if(cell.d!==undefined){
    var serial=excelDate(cell.d);
    if(serial===null) return "";
    return '<c r="'+ref+'" s="'+s+'"><v>'+serial+'</v></c>';
  }
  if(cell.f){
    var t=typeof cell.v==="string"?' t="str"':"";
    return '<c r="'+ref+'" s="'+s+'"'+t+'><f>'+xmlEsc(cell.f)+'</f><v>'+xmlEsc(cell.v)+'</v></c>';
  }
  if(typeof cell.v==="number") return '<c r="'+ref+'" s="'+s+'"><v>'+cell.v+'</v></c>';
  return '<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+xmlEsc(cell.v)+'</t></is></c>';
}
function xlsxSheetXml(sheet){
  var maxCol=sheet.cols?sheet.cols.length:1;
  sheet.rows.forEach(function(row){ if(row.length>maxCol) maxCol=row.length; });
  var out='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '+
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'+
    '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'+
    '<dimension ref="A1:'+colName(maxCol-1)+Math.max(1,sheet.rows.length)+'"/>'+
    '<sheetViews><sheetView workbookViewId="0">'+
    (sheet.freeze?'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>'
                 :'<selection activeCell="A1" sqref="A1"/>')+
    '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>';
  if(sheet.cols){
    out+='<cols>'+sheet.cols.map(function(w,i){
      return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>';
    }).join("")+'</cols>';
  }
  out+='<sheetData>';
  sheet.rows.forEach(function(row,ri){
    var ht=sheet.rowHeights&&sheet.rowHeights[ri+1];
    out+='<row r="'+(ri+1)+'"'+(ht?' ht="'+ht+'" customHeight="1"':"")+'>';
    row.forEach(function(cell,ci){ out+=xlsxCellXml(cell,colName(ci)+(ri+1)); });
    out+='</row>';
  });
  out+='</sheetData>';
  if(sheet.filter) out+='<autoFilter ref="'+sheet.filter+'"/>';
  if(sheet.merges&&sheet.merges.length){
    out+='<mergeCells count="'+sheet.merges.length+'">'+sheet.merges.map(function(m){
      return '<mergeCell ref="'+m+'"/>';
    }).join("")+'</mergeCells>';
  }
  out+='<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'+
    '<pageSetup paperSize="9" orientation="'+(sheet.landscape?"landscape":"portrait")+'" fitToWidth="1" fitToHeight="0"/></worksheet>';
  return out;
}
function crc32(bytes){
  var table=crc32.table;
  if(!table){
    table=[];
    for(var n=0;n<256;n++){
      var c=n;
      for(var k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);
      table[n]=c>>>0;
    }
    crc32.table=table;
  }
  var crc=0xFFFFFFFF;
  for(var i=0;i<bytes.length;i++) crc=table[(crc^bytes[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function zipStore(files){
  var encoder=new TextEncoder(), chunks=[], central=[], offset=0, now=new Date();
  var dosTime=((now.getHours()&31)<<11)|((now.getMinutes()&63)<<5)|((Math.floor(now.getSeconds()/2))&31);
  var dosDate=(((Math.max(1980,now.getFullYear())-1980)&127)<<9)|(((now.getMonth()+1)&15)<<5)|(now.getDate()&31);
  files.forEach(function(file){
    var name=encoder.encode(file.name), data=file.data, crc=crc32(data);
    var local=new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true); local.setUint16(4,20,true); local.setUint16(6,0x0800,true);
    local.setUint16(8,0,true); local.setUint16(10,dosTime,true); local.setUint16(12,dosDate,true);
    local.setUint32(14,crc,true); local.setUint32(18,data.length,true); local.setUint32(22,data.length,true);
    local.setUint16(26,name.length,true); local.setUint16(28,0,true);
    chunks.push(new Uint8Array(local.buffer),name,data);
    var cen=new DataView(new ArrayBuffer(46));
    cen.setUint32(0,0x02014b50,true); cen.setUint16(4,20,true); cen.setUint16(6,20,true);
    cen.setUint16(8,0x0800,true); cen.setUint16(10,0,true); cen.setUint16(12,dosTime,true); cen.setUint16(14,dosDate,true);
    cen.setUint32(16,crc,true); cen.setUint32(20,data.length,true); cen.setUint32(24,data.length,true);
    cen.setUint16(28,name.length,true); cen.setUint32(38,0,true); cen.setUint32(42,offset,true);
    central.push(new Uint8Array(cen.buffer),name);
    offset+=30+name.length+data.length;
  });
  var centralSize=0;
  central.forEach(function(c){ centralSize+=c.length; });
  var end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true); end.setUint16(10,files.length,true);
  end.setUint32(12,centralSize,true); end.setUint32(16,offset,true);
  var all=chunks.concat(central,[new Uint8Array(end.buffer)]), total=0, pos=0;
  all.forEach(function(c){ total+=c.length; });
  var out=new Uint8Array(total);
  all.forEach(function(c){ out.set(c,pos); pos+=c.length; });
  return out;
}
function xlsxBlob(sheets){
  var encoder=new TextEncoder();
  function file(name,xml){ return {name:name,data:encoder.encode(xml)}; }
  var contentTypes='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
    '<Default Extension="xml" ContentType="application/xml"/>'+
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+
    sheets.map(function(s,i){
      return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join("")+'</Types>';
  var rootRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  var workbook='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '+
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'+
    '<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="16000" windowHeight="9000"/></bookViews><sheets>'+
    sheets.map(function(s,i){
      return '<sheet name="'+xmlEsc(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>';
    }).join("")+'</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  var workbookRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    sheets.map(function(s,i){
      return '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>';
    }).join("")+
    '<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  var files=[file("[Content_Types].xml",contentTypes),file("_rels/.rels",rootRels),
    file("xl/workbook.xml",workbook),file("xl/_rels/workbook.xml.rels",workbookRels),
    file("xl/styles.xml",XLSX_STYLES)];
  sheets.forEach(function(s,i){ files.push(file("xl/worksheets/sheet"+(i+1)+".xml",xlsxSheetXml(s))); });
  return new Blob([zipStore(files)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
// xlsx-writer-end

function xH(t){ return {v:t,s:1}; }
function xT(t){ return {v:t,s:8}; }
function xL(t){ return {v:t,s:5}; }
function xM(v,bold){ return {v:Math.round(v*100)/100,s:bold?7:2}; }
function xF(f,v,s){ return {f:f,v:(typeof v==="number"?Math.round(v*100)/100:v),s:s||2}; }
function xD(iso){ return iso?{d:iso,s:3}:null; }
function xP(v){ return {v:v,s:9}; }

function buildExcelSheets(){
  var c=calc(), p=state.month.split("-");
  var resumo={name:"Resumo",cols:[48,20],merges:["A1:B1","A15:B15"],rowHeights:{1:26,15:32},rows:[
    [{v:"Controle Financeiro",s:4}],
    [xL("Mês de referência"),xT(p[1]+"/"+p[0])],
    [],
    [xH("Item"),xH("Valor")],
    [xL("Renda base"),xM(state.income)],
    [xL("Receitas extras"),xM(c.extra)],
    [xL("Renda total do mês"),xF("SUM(B5:B6)",c.incomeTotal,7)],
    [xL("Guardar por mês"),xM(state.save)],
    [xL("Já gastou"),xM(c.spent)],
    [xL("A pagar (boletos, contas e dívidas)"),xM(c.pending)],
    [xL("Pago no mês (já está em “Já gastou”)"),xM(c.paidMonth)],
    [xL("Sobra livre no mês"),xF("B7-B8-B9-B10",c.free,7)],
    [xL(c.perDayLabel),xF("B12/"+c.divisor,c.perDay)],
    [],
    [xT("Sobra livre = renda total − guardar − já gastou − a pagar. As outras abas trazem todos os lançamentos, contas, categorias e metas.")]
  ]};

  var txs=state.txs.slice().sort(function(a,b){return a.date.localeCompare(b.date);});
  var txRows=[[xH("Data"),xH("Tipo"),xH("Descrição"),xH("Categoria"),xH("Valor"),xH("Quem lançou")]];
  txs.forEach(function(t){
    txRows.push([xD(t.date),xT(t.type==="receita"?"Receita":"Gasto"),xT(t.desc),
      xT(t.type==="receita"?"—":t.category),xM(t.type==="receita"?t.value:-t.value),xT(t.who||"Eu")]);
  });
  if(txs.length){
    var txTotal=txs.reduce(function(sum,t){return sum+(t.type==="receita"?t.value:-t.value);},0);
    txRows.push([xL("Total de todos os lançamentos (receitas − gastos)"),null,null,null,
      xF("SUM(E2:E"+(txs.length+1)+")",txTotal,7)]);
  }
  var lancamentos={name:"Lançamentos",cols:[14,12,42,22,16,16],freeze:true,landscape:true,
    filter:txs.length?"A1:F"+(txs.length+1):null,
    merges:txs.length?["A"+(txs.length+2)+":D"+(txs.length+2)]:null,rows:txRows};

  var bills=state.bills.slice().sort(function(a,b){return (a.due||"").localeCompare(b.due||"");});
  var billRows=[[xH("Tipo"),xH("Nome"),xH("Categoria"),xH("Vencimento"),xH("Valor"),xH("Situação"),xH("Data do pagamento")]];
  bills.forEach(function(b){
    billRows.push([xT(b.type==="Pessoa"?"Pessoa (devo para)":b.type),xT(b.name),xT(b.category),
      xD(b.due),xM(b.value),xT(b.status==="paga"?"Paga":"Pendente"),xD(b.paidDate)]);
  });
  var today=new Date(); today.setHours(0,0,0,0);
  var pendingAll=0,paidAll=0,overdueAll=0;
  bills.forEach(function(b){
    if(b.status==="paga") paidAll+=b.value;
    else{
      pendingAll+=b.value;
      var due=parseDate(b.due);
      if(due&&due<today) overdueAll+=b.value;
    }
  });
  var billTotalRow=bills.length+3;
  billRows.push([]);
  billRows.push([xL("Total pendente (todas as contas da planilha)"),null,null,null,
    xF('SUMIF(F:F,"Pendente",E:E)',pendingAll,7)]);
  billRows.push([xL("Total vencido"),null,null,null,
    xF('SUMIFS(E:E,F:F,"Pendente",D:D,"<"&TODAY())',overdueAll,7)]);
  billRows.push([xL("Total pago"),null,null,null,
    xF('SUMIF(F:F,"Paga",E:E)',paidAll,7)]);
  var boletos={name:"Boletos e dívidas",cols:[20,36,22,14,16,13,18],freeze:true,landscape:true,
    filter:bills.length?"A1:G"+(bills.length+1):null,
    merges:["A"+billTotalRow+":D"+billTotalRow,"A"+(billTotalRow+1)+":D"+(billTotalRow+1),"A"+(billTotalRow+2)+":D"+(billTotalRow+2)],
    rows:billRows};

  var totals=catTotals(c);
  var catRows=[[xH("Categoria"),xH("Gasto + contas pendentes no mês"),xH("Limite mensal"),xH("Restante do limite")]];
  CATEGORIES.forEach(function(cat,i){
    var limit=state.limits[cat]||0, row=i+2;
    catRows.push([xT(cat),xM(totals[cat]||0),limit>0?xM(limit):null,
      xF('IF(C'+row+'="","",C'+row+'-B'+row+')',limit>0?limit-(totals[cat]||0):"")]);
  });
  catRows.push([xL("Total"),xF("SUM(B2:B"+(CATEGORIES.length+1)+")",
    CATEGORIES.reduce(function(sum,cat){return sum+(totals[cat]||0);},0),7),
    xF("SUM(C2:C"+(CATEGORIES.length+1)+")",
    CATEGORIES.reduce(function(sum,cat){return sum+(state.limits[cat]||0);},0),7),null]);
  var categorias={name:"Categorias",cols:[24,34,16,20],freeze:true,rows:catRows};

  var goalRows=[[xH("Nome"),xH("Valor da meta"),xH("Já guardado"),xH("Falta"),xH("Prazo"),xH("Concluído")]];
  state.goals.forEach(function(g,i){
    var row=i+2;
    goalRows.push([xT(g.name),xM(g.target),xM(g.saved),
      xF("MAX(B"+row+"-C"+row+",0)",Math.max(0,g.target-g.saved)),
      xD(g.deadline),xF("IF(B"+row+"=0,0,C"+row+"/B"+row+")",g.target>0?g.saved/g.target:0,6)]);
  });
  if(state.goals.length){
    var lastGoal=state.goals.length+1;
    var targetTotal=state.goals.reduce(function(sum,g){return sum+g.target;},0);
    var savedTotal=state.goals.reduce(function(sum,g){return sum+g.saved;},0);
    goalRows.push([xL("Total"),xF("SUM(B2:B"+lastGoal+")",targetTotal,7),
      xF("SUM(C2:C"+lastGoal+")",savedTotal,7),
      xF("SUM(D2:D"+lastGoal+")",state.goals.reduce(function(sum,g){return sum+Math.max(0,g.target-g.saved);},0),7),
      null,xF("IF(B"+(lastGoal+1)+"=0,0,C"+(lastGoal+1)+"/B"+(lastGoal+1)+")",targetTotal>0?savedTotal/targetTotal:0,6)]);
  }
  var metas={name:"Metas",cols:[36,16,16,16,14,13],freeze:true,rows:goalRows};

  var sim=simOptions();
  var best=Math.max.apply(null,sim.options.map(function(o){return o.result.final;}));
  var simRows=[
    [xL("Valor inicial"),xM(sim.initial)],
    [xL("Aporte por mês"),xM(sim.monthly)],
    [xL("Por quantos meses"),{v:sim.months,s:8}],
    [xL("CDI ao ano"),xP(sim.cdi)],
    [xL("Selic ao ano"),xP(sim.selic)],
    [],
    [xH("Aplicação"),xH("Taxa ao ano"),xH("Total investido"),xH("Rendimento líquido"),xH("Valor final")]
  ];
  sim.options.forEach(function(o){
    simRows.push([xT(o.name),xP(o.rate),xM(o.result.invested),xM(o.result.gain),
      xM(o.result.final,o.result.final===best&&(sim.initial>0||sim.monthly>0))]);
  });
  var simulador={name:"Simulador",cols:[38,15,18,20,16],landscape:true,rows:simRows};

  return [resumo,lancamentos,boletos,categorias,metas,simulador];
}

function downloadExcel(){
  var blob=xlsxBlob(buildExcelSheets());
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="controle-financeiro-"+state.month+".xlsx";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(a.href); },4000);
  var empty=state.income<=0&&state.save<=0&&!state.txs.length&&!state.bills.length&&!state.goals.length;
  toast(empty?"Planilha baixada (ainda vazia). Lance seus valores e baixe de novo para guardar."
             :"Planilha do Excel baixada.");
}
document.querySelectorAll(".js-download-excel").forEach(function(b){
  b.addEventListener("click",downloadExcel);
});

/* export */
function csvCell(v){ return '"'+String(v==null?"":v).replace(/"/g,'""')+'"'; }
$("downloadCsv").addEventListener("click",function(){
  var lines=[];
  lines.push(["Controle Financeiro — mês "+state.month].map(csvCell).join(";"));
  lines.push(["Renda base",state.income.toFixed(2).replace(".",",")].map(csvCell).join(";"));
  lines.push(["Guardar por mês",state.save.toFixed(2).replace(".",",")].map(csvCell).join(";"));
  lines.push("");
  lines.push(["Lançamentos"].map(csvCell).join(";"));
  lines.push(["Data","Tipo","Descrição","Categoria","Valor"].map(csvCell).join(";"));
  state.txs.slice().sort(function(a,b){return a.date.localeCompare(b.date);}).forEach(function(t){
    lines.push([fmtDate(t.date),t.type==="receita"?"Receita":"Gasto",t.desc,t.category,(t.type==="receita"?t.value:-t.value).toFixed(2).replace(".",",")].map(csvCell).join(";"));
  });
  lines.push("");
  lines.push(["Boletos, contas e dívidas"].map(csvCell).join(";"));
  lines.push(["Tipo","Nome","Categoria","Vencimento","Valor","Situação","Data do pagamento"].map(csvCell).join(";"));
  state.bills.forEach(function(b){
    lines.push([b.type,b.name,b.category,fmtDate(b.due),b.value.toFixed(2).replace(".",","),b.status==="paga"?"Paga":"Pendente",b.paidDate?fmtDate(b.paidDate):""].map(csvCell).join(";"));
  });
  lines.push("");
  lines.push(["Metas"].map(csvCell).join(";"));
  lines.push(["Nome","Valor da meta","Já guardado","Prazo"].map(csvCell).join(";"));
  state.goals.forEach(function(g){
    lines.push([g.name,g.target.toFixed(2).replace(".",","),g.saved.toFixed(2).replace(".",","),g.deadline?fmtDate(g.deadline):""].map(csvCell).join(";"));
  });
  var blob=new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="controle-financeiro-"+state.month+".csv";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
  toast("CSV baixado.");
});
$("copySummary").addEventListener("click",function(){
  var c=calc();
  var p=state.month.split("-");
  var text="Controle financeiro — "+p[1]+"/"+p[0]+"\n"+
    "Renda do mês: "+money(c.incomeTotal)+"\n"+
    "Já gastou: "+money(c.spent)+"\n"+
    "A pagar (boletos, contas e dívidas): "+money(c.pending)+(c.overdue>0?" ("+money(c.overdue)+" vencido)":"")+"\n"+
    "Pago no mês: "+money(c.paidMonth)+"\n"+
    "Guardar: "+money(state.save)+"\n"+
    "Sobra livre: "+money(c.free)+"\n"+
    c.perDayLabel+": "+money(c.perDay);
  function done(){ toast("Resumo copiado."); }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,function(){fallback();});
  } else fallback();
  function fallback(){
    var ta=document.createElement("textarea"); ta.value=text; document.body.appendChild(ta);
    ta.select(); try{document.execCommand("copy"); done();}catch(e){ toast("Não foi possível copiar automaticamente."); }
    ta.remove();
  }
});

/* link com os dados (para o bot do WhatsApp / Muse) */
$("copyDataLink").addEventListener("click",function(){
  var link=dataLink();
  function done(){ toast("Link copiado! Quem abrir entra com seus dados já lançados."); }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(link).then(done,function(){fallback();});
  } else fallback();
  function fallback(){
    var ta=document.createElement("textarea"); ta.value=link; document.body.appendChild(ta);
    ta.select(); try{document.execCommand("copy"); done();}catch(e){ toast("Não foi possível copiar automaticamente."); }
    ta.remove();
  }
});

/* clear */
$("clearAll").addEventListener("click",function(){$("clearModal").classList.add("open");});
$("clearCancel").addEventListener("click",function(){$("clearModal").classList.remove("open");});
$("clearModal").addEventListener("click",function(e){ if(e.target===this) this.classList.remove("open"); });
$("clearConfirm").addEventListener("click",function(){
  state.income=0; state.save=0; state.txs=[]; state.bills=[]; state.goals=[]; state.limits={};
  state.payday=0; state.partnerName=""; state.debtMonthly=0;
  state.recurring=[]; state.lastLaunchDate=""; state.streak=0; state.bestStreak=0;
  state.achievements=[]; state.achievementsSeeded=true;
  $("incomeInput").value=""; $("saveInput").value="";
  resetTxForm(); resetBillForm(); resetGoalForm();
  $("clearModal").classList.remove("open");
  render(); toast("Tudo apagado. Pode recomeçar.");
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){ closePay(); $("clearModal").classList.remove("open"); }
});

$("quickToggle").addEventListener("click",function(){
  var panel=$("quickPanel");
  panel.hidden=!panel.hidden;
  this.setAttribute("aria-expanded",panel.hidden?"false":"true");
  if(!panel.hidden) $("quickInput").focus();
});

/* ---------- quick entry: "diga sua conta" ---------- */
var CAT_HINTS=[
  [/aluguel|condom[ií]nio|moradia/,"Moradia"],
  [/mercado|feira|restaurante|lanche|ifood|padaria|a[çc]ougue/,"Alimentação"],
  [/gasolina|combust[ií]vel|[uú]ber|[oô]nibus|passagem|transporte/,"Transporte"],
  [/farm[aá]cia|rem[eé]dio|m[eé]dico|sa[uú]de|dentista/,"Saúde"],
  [/luz|[aá]gua|internet|telefone|celular|g[aá]s|energia/,"Contas da casa"],
  [/cart[aã]o|fatura|empr[eé]stimo|financiamento/,"Cartão e dívidas"],
  [/cinema|jogo|streaming|netflix|lazer|viagem/,"Lazer"],
  [/roupa|t[eê]nis|compra|sapato/,"Compras"],
  [/curso|escola|faculdade|livro|educa[çc][aã]o/,"Educação"]
];
function guessCategory(text,fallback){
  var low=text.toLowerCase();
  for(var i=0;i<CAT_HINTS.length;i++) if(CAT_HINTS[i][0].test(low)) return CAT_HINTS[i][1];
  return fallback||"Outros";
}
function quickFeedback(msg,isError){
  var f=$("quickFeedback");
  f.textContent=msg; f.hidden=false;
  f.classList.toggle("err",!!isError);
}
function parseQuick(raw){
  var text=" "+raw.trim()+" ", due=null, m;
  var today=new Date(); today.setHours(0,0,0,0);
  m=text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if(m){
    var y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):today.getFullYear();
    due=new Date(y,+m[2]-1,+m[1]);
    text=text.replace(m[0]," ");
  } else {
    m=text.match(/\b(?:vence|vencimento|dia)\s*(?:dia\s*)?(\d{1,2})\b/i);
    if(m){
      var day=Math.min(31,+m[1]);
      due=new Date(today.getFullYear(),today.getMonth(),day);
      if(due<today) due=new Date(today.getFullYear(),today.getMonth()+1,day);
      text=text.replace(m[0]," ");
    }
  }
  text=text.replace(/\bvence\b/i," ");
  m=text.match(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/i);
  if(!m) return null;
  var value=parseFloat(m[1].replace(/\.(?=\d{3}\b)/g,"").replace(",","."));
  if(!isFinite(value)||value<=0) return null;
  text=text.replace(m[0]," ");
  var low=text.toLowerCase(), kind;
  if(/\b(recebi|ganhei|entrou|vendi)\b/.test(low)) kind="receita";
  else if(/\b(devo|devendo|d[ií]vida)\b/.test(low)) kind="Pessoa";
  else if(/\b(gastei|comprei|paguei)\b/.test(low)) kind="gasto";
  else if(/\b(boleto|fatura)\b/.test(low)) kind="Boleto";
  else if(/\bconta\b/.test(low)||due) kind="Conta";
  else kind="gasto";
  var desc=text
    .replace(/\b(recebi|ganhei|entrou|vendi|devo|devendo|d[ií]vida|gastei|comprei|paguei|boleto|fatura|conta|reais|real)\b/gi," ")
    .replace(/\s+/g," ").trim()
    .replace(/^(?:(?:de|da|do|das|dos|no|na|nos|nas|pro|pra|para|com|em|a|o)\s+)+/i,"")
    .replace(/\s+(de|da|do|no|na|pro|pra|para)$/i,"").trim();
  if(!desc) desc=kind==="receita"?"Receita extra":kind==="gasto"?"Gasto":kind;
  desc=desc.charAt(0).toUpperCase()+desc.slice(1);
  return {kind:kind,desc:desc,value:value,due:due};
}
$("quickForm").addEventListener("submit",function(e){
  e.preventDefault();
  var raw=$("quickInput").value;
  var p=parseQuick(raw);
  if(!p){
    quickFeedback("Não consegui entender o valor. Tente algo como “boleto de 189,90 da internet vence dia 15”.",true);
    return;
  }
  if(p.kind==="receita"||p.kind==="gasto"){
    state.txs.push({id:uid(),type:p.kind,desc:p.desc,value:p.value,date:dateKey(new Date()),
      category:guessCategory(p.desc),fromBill:null,who:"Eu"});
    noteLaunch();
    render();
    quickFeedback("Lançado: "+(p.kind==="receita"?"receita":"gasto")+" de "+money(p.value)+" — "+p.desc+".");
    toast(p.kind==="receita"?"Receita adicionada.":"Gasto adicionado.");
  } else {
    var dueKey=dateKey(p.due||new Date());
    state.bills.push({id:uid(),type:p.kind,name:p.desc,value:p.value,due:dueKey,
      category:guessCategory(p.desc,p.kind==="Pessoa"?"Cartão e dívidas":"Outros"),
      status:"pendente",paidDate:null});
    state.billFilter="pendentes"; syncBillFilter();
    render();
    quickFeedback("Lançado: "+(p.kind==="Pessoa"?"dívida com ":"")+p.desc+" — "+money(p.value)+", vencimento "+fmtDate(dueKey)+". Confirme o pagamento na seção de boletos quando pagar.");
    toast(p.kind==="Pessoa"?"Dívida adicionada.":p.kind+" adicionado.");
  }
  $("quickInput").value="";
  $("quickInput").focus();
});
document.querySelectorAll("[data-quick-example]").forEach(function(b){
  b.addEventListener("click",function(){
    $("quickInput").value=b.getAttribute("data-quick-example");
    $("quickInput").focus();
  });
});


/* ---------- v9: salário, semana, nome limpo, casal, alerta, recibo ---------- */
function nextPayday(){
  if(!state.payday) return null;
  var today=new Date(); today.setHours(0,0,0,0);
  function paydayIn(y,m){
    var last=new Date(y,m+1,0).getDate();
    return new Date(y,m,Math.min(state.payday,last));
  }
  var d=paydayIn(today.getFullYear(),today.getMonth());
  if(d<today) d=paydayIn(today.getFullYear(),today.getMonth()+1);
  return {date:d,days:Math.round((d-today)/86400000)};
}
function setIfIdle(el,value){
  if(el&&document.activeElement!==el&&String(el.value)!==String(value)) el.value=value;
}
function renderExtras(c){
  /* --- alerta de vencimento (visível em qualquer aba) --- */
  var alertEl=$("billAlert");
  if(alertEl){
    var today=new Date(); today.setHours(0,0,0,0);
    var urgent=state.bills.filter(function(b){
      if(b.status!=="pendente") return false;
      var due=parseDate(b.due);
      return due&&Math.round((due-today)/86400000)<=3;
    }).sort(function(a,b){return (a.due||"").localeCompare(b.due||"");});
    if(urgent.length){
      var overdueN=urgent.filter(function(b){return parseDate(b.due)<today;}).length;
      var total=urgent.reduce(function(sum,b){return sum+b.value;},0);
      alertEl.innerHTML="<strong>Atenção:</strong> "+urgent.length+(urgent.length===1?" conta vence":" contas vencem")+
        " em até 3 dias"+(overdueN>0?" ("+overdueN+" já vencida"+(overdueN===1?"":"s")+")":"")+
        " — total de "+money(total)+". Primeira: "+esc(urgent[0].name)+" ("+money(urgent[0].value)+", "+fmtDate(urgent[0].due)+"). Veja em Boletos e dívidas ou monte o plano em Nome limpo.";
      alertEl.hidden=false;
    } else alertEl.hidden=true;
  }
  /* --- sobreviver até o salário --- */
  var np=nextPayday(), payInfo=$("paydayInfo");
  setIfIdle($("paydayInput"),state.payday||"");
  if(payInfo){
    if(!np){
      payInfo.innerHTML="Informe o dia em que você recebe para ver quantos dias faltam e quanto pode gastar por dia até lá.";
    } else {
      var perDayUntil=c.free/Math.max(1,np.days);
      payInfo.innerHTML=(np.days===0
        ? "<strong>Hoje é dia de salário.</strong> "
        : "Faltam <strong>"+np.days+(np.days===1?" dia":" dias")+"</strong> para o salário ("+fmtDate(dateKey(np.date))+"). ")+
        "Sobra livre de <strong>"+money(c.free)+"</strong> — dá para gastar <strong>"+money(perDayUntil)+" por dia</strong> até lá sem quebrar o mês.";
    }
  }
  /* --- resumo da semana --- */
  var weekStart=new Date(); weekStart.setHours(0,0,0,0); weekStart.setDate(weekStart.getDate()-6);
  var weekSpent=0,biggest=null;
  state.txs.forEach(function(t){
    if(t.type!=="gasto") return;
    var d=parseDate(t.date);
    if(d&&d>=weekStart&&d<=new Date()){
      weekSpent+=t.value;
      if(!biggest||t.value>biggest.value) biggest=t;
    }
  });
  var weekly=$("weeklyInfo");
  if(weekly){
    weekly.innerHTML="Você gastou <strong>"+money(weekSpent)+"</strong> nos últimos 7 dias."+
      (biggest?" Maior gasto: <strong>"+esc(biggest.desc)+"</strong> ("+money(biggest.value)+").":" Nenhum gasto lançado na semana.")+
      " Sobra livre: <strong>"+money(c.free)+"</strong>"+(np?" até o salário em "+fmtDate(dateKey(np.date))+".":".");
  }
  var weeklyWhats=$("weeklyWhats");
  if(weeklyWhats){
    var msg="Meu resumo da semana no Controle Financeiro:\n"+
      "• Gastei "+money(weekSpent)+" nos últimos 7 dias\n"+
      (biggest?"• Maior gasto: "+biggest.desc+" ("+money(biggest.value)+")\n":"")+
      "• Sobra livre: "+money(c.free)+(np?" até o salário ("+fmtDate(dateKey(np.date))+")":"")+"\n"+
      "• Pode gastar hoje: "+money(c.perDay);
    weeklyWhats.href="https://wa.me/?text="+encodeURIComponent(msg);
  }
  /* --- modo casal --- */
  setIfIdle($("partnerNameInput"),state.partnerName||"");
  var whoSel=$("txWho");
  if(whoSel){
    var current=whoSel.value||"Eu";
    var opts='<option value="Eu">Eu</option>';
    if(state.partnerName) opts+='<option value="'+esc(state.partnerName)+'">'+esc(state.partnerName)+'</option>';
    if(whoSel.innerHTML!==opts) whoSel.innerHTML=opts;
    whoSel.value=(current==="Eu"||current===state.partnerName)?current:"Eu";
  }
  var couple=$("coupleTotals");
  if(couple){
    if(!state.partnerName){
      couple.innerHTML="Coloque o nome do parceiro(a) para separar quem lançou cada gasto.";
    } else {
      var mine=0,theirs=0;
      state.txs.forEach(function(t){
        if(t.type!=="gasto"||!inMonth(t.date)) return;
        if(t.who===state.partnerName) theirs+=t.value; else mine+=t.value;
      });
      couple.innerHTML="Gastos do mês — <strong>Eu: "+money(mine)+"</strong> · <strong>"+esc(state.partnerName)+": "+money(theirs)+"</strong>.";
    }
  }
  renderDebtPlan();
  renderV12(c);
}
function renderDebtPlan(){
  var list=$("debtPlanList"), summary=$("debtPlanSummary");
  if(!list||!summary) return;
  setIfIdle($("debtMonthlyInput"),state.debtMonthly||"");
  var debts=state.bills.filter(function(b){return b.status==="pendente";})
    .sort(function(a,b){return b.value-a.value;});
  var total=debts.reduce(function(sum,b){return sum+b.value;},0);
  if(!debts.length){
    summary.innerHTML="Nenhuma dívida ou boleto pendente. Nome limpo!";
    list.innerHTML='<div class="empty">Nada pendente por aqui.<br>Cadastre boletos e dívidas na aba “Boletos e dívidas” para montar o plano.</div>';
    return;
  }
  if(!(state.debtMonthly>0)){
    summary.innerHTML="Você tem <strong>"+debts.length+(debts.length===1?" pendência":" pendências")+"</strong> somando <strong>"+money(total)+"</strong>. Informe quanto consegue pagar por mês para ver em quanto tempo quita tudo.";
  } else {
    var months=Math.ceil(total/state.debtMonthly);
    var clear=new Date(); clear.setMonth(clear.getMonth()+months);
    summary.innerHTML="Pagando <strong>"+money(state.debtMonthly)+" por mês</strong>, você quita os <strong>"+money(total)+"</strong> em <strong>"+months+(months===1?" mês":" meses")+"</strong> — livre por volta de <strong>"+fmtDate(dateKey(clear))+"</strong>. Ordem: maior dívida primeiro.";
  }
  /* simulação mês a mês na ordem da lista */
  var remaining=debts.map(function(b){return b.value;});
  var clearMonth=debts.map(function(){return null;});
  if(state.debtMonthly>0){
    var month=0,guard=0;
    while(remaining.some(function(v){return v>0.004;})&&guard<600){
      month++; guard++;
      var budget=state.debtMonthly;
      for(var i=0;i<remaining.length&&budget>0;i++){
        if(remaining[i]<=0) continue;
        var pay=Math.min(remaining[i],budget);
        remaining[i]-=pay; budget-=pay;
        if(remaining[i]<=0.004&&clearMonth[i]===null) clearMonth[i]=month;
      }
    }
  }
  list.innerHTML=debts.map(function(b,i){
    var when="";
    if(clearMonth[i]){
      var d=new Date(); d.setMonth(d.getMonth()+clearMonth[i]);
      when='<span class="chip paid">Quitada no mês '+clearMonth[i]+' ('+fmtDate(dateKey(d))+')</span>';
    }
    return '<div class="item"><div class="item-main"><div class="item-title">'+(i+1)+'. '+esc(b.name)+'</div>'+
      '<div class="item-meta">'+billChip(b)+when+'<br>Vencimento: '+fmtDate(b.due)+'</div></div>'+
      '<div class="item-right"><div class="item-amount">'+money(b.value)+'</div></div></div>';
  }).join("");
}
if($("paydayInput")) $("paydayInput").addEventListener("input",function(){
  var v=parseInt(this.value,10);
  state.payday=(v>=1&&v<=31)?v:0;
  render();
});
if($("partnerNameInput")) $("partnerNameInput").addEventListener("input",function(){
  state.partnerName=this.value.trim().slice(0,30);
  render();
});
if($("debtMonthlyInput")) $("debtMonthlyInput").addEventListener("input",function(){
  state.debtMonthly=num(this);
  render();
});
if($("invitePartner")) $("invitePartner").addEventListener("click",function(){
  var link=dataLink();
  function done(){ toast("Link de convite copiado! Mande para seu parceiro(a) no WhatsApp."); }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(link).then(done,function(){fallback();});
  } else fallback();
  function fallback(){
    var ta=document.createElement("textarea"); ta.value=link; document.body.appendChild(ta);
    ta.select(); try{document.execCommand("copy"); done();}catch(e){ toast("Não foi possível copiar automaticamente."); }
    ta.remove();
  }
});
document.querySelectorAll("[data-add-value]").forEach(function(b){
  b.addEventListener("click",function(){
    var target=$(b.getAttribute("data-add-target")||"txValue");
    if(!target) return;
    var add=parseFloat(b.getAttribute("data-add-value"))||0;
    var cur=parseFloat(String(target.value).replace(",","."))||0;
    target.value=(Math.round((cur+add)*100)/100).toFixed(2);
    target.focus();
  });
});
/* foto do recibo: OCR preguiçoso via CDN (tesseract.js), só quando usado */
var ocrLoading=null;
function loadOcr(){
  if(window.Tesseract) return Promise.resolve(window.Tesseract);
  if(ocrLoading) return ocrLoading;
  ocrLoading=new Promise(function(resolve,reject){
    var sc=document.createElement("script");
    sc.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    sc.onload=function(){ window.Tesseract?resolve(window.Tesseract):reject(new Error("ocr")); };
    sc.onerror=function(){ ocrLoading=null; reject(new Error("ocr")); };
    document.head.appendChild(sc);
  });
  return ocrLoading;
}
function receiptStatus(msg){ var el=$("receiptStatus"); if(el) el.textContent=msg; }
if($("receiptBtn")&&$("receiptInput")){
  $("receiptBtn").addEventListener("click",function(){ $("receiptInput").click(); });
  $("receiptInput").addEventListener("change",function(){
    var file=this.files&&this.files[0];
    this.value="";
    if(!file) return;
    receiptStatus("Lendo a foto do recibo… pode levar alguns segundos na primeira vez.");
    loadOcr().then(function(Tesseract){
      return Tesseract.recognize(file,"por");
    }).then(function(result){
      var text=(result&&result.data&&result.data.text)||"";
      var values=[],m,re=/(?:R\$\s*)?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/g;
      while((m=re.exec(text))!==null){
        var v=parseFloat(m[1].replace(/\./g,"").replace(",","."));
        if(isFinite(v)&&v>0&&v<100000) values.push(v);
      }
      if(!values.length){
        receiptStatus("Não consegui ler um valor nessa foto. Sem problema: lance na mão aqui em cima.");
        return;
      }
      var value=Math.max.apply(null,values);
      var lines=text.split(/\n/).map(function(l){return l.trim();}).filter(function(l){return l.length>=3;});
      var desc="";
      for(var i=0;i<lines.length;i++){
        var l=lines[i];
        if(/[A-Za-zÀ-ÿ]{3,}/.test(l)&&!/total|cnpj|cpf|valor|troco|dinheiro|cart[aã]o|data|hora|cupom|nota/i.test(l)){
          desc=l.replace(/\s+/g," ").slice(0,40);
          break;
        }
      }
      setTxType("gasto");
      $("txValue").value=value.toFixed(2);
      if(desc&&!$("txDesc").value) $("txDesc").value=desc.charAt(0).toUpperCase()+desc.slice(1).toLowerCase();
      receiptStatus("Li "+money(value)+" na foto e preenchi para você. Confira descrição, valor e categoria — depois toque em “Adicionar gasto”.");
      $("txValue").focus();
    }).catch(function(){
      receiptStatus("Não consegui ler a foto agora (pode ser a internet). Sem problema: lance na mão aqui em cima.");
    });
  });
}


/* ---------- v12: retenção — streak, conquistas, recorrentes, gráficos,
   resumo do dia, busca/filtro e lançamento rápido ---------- */
var CAT_COLORS=["#0b6b4f","#1d5fa8","#b7791f","#c2457a","#6d4fc2","#0e7c86","#c2512f","#2e7d32","#455a64","#8a6d3b"];
function dayOffsetKey(offset){
  var d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+offset);
  return dateKey(d);
}
function effectiveStreak(){
  if(state.lastLaunchDate===dayOffsetKey(0)||state.lastLaunchDate===dayOffsetKey(-1)) return state.streak;
  return 0;
}
function deriveStreakFromTxs(){
  if(state.lastLaunchDate||!state.txs.length) return;
  var days={};
  state.txs.forEach(function(t){ if(t.date&&t.date<=dayOffsetKey(0)) days[t.date]=true; });
  var keys=Object.keys(days).sort();
  if(!keys.length) return;
  var run=1;
  for(var i=keys.length-1;i>0;i--){
    var prev=parseDate(keys[i]); prev.setDate(prev.getDate()-1);
    if(days[dateKey(prev)]) run++; else break;
  }
  state.lastLaunchDate=keys[keys.length-1];
  state.streak=run;
  state.bestStreak=Math.max(state.bestStreak,run);
}
function noteLaunch(){
  var today=dayOffsetKey(0);
  if(state.lastLaunchDate!==today){
    state.streak=(state.lastLaunchDate===dayOffsetKey(-1))?state.streak+1:1;
    state.lastLaunchDate=today;
    if(state.streak>state.bestStreak) state.bestStreak=state.streak;
  }
  checkAchievements();
}
var ACHIEVEMENTS=[
  {id:"primeiro-lancamento",title:"Primeiro lançamento",desc:"Você começou a controlar o mês.",
   icon:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
   test:function(){return state.txs.length>=1;}},
  {id:"sete-dias",title:"7 dias seguidos",desc:"Uma semana lançando todo dia.",
   icon:'<path d="M12 3c1 3-2 4.5-2 7a4.5 4.5 0 0 0 9 0c0-1.5-.5-2.5-1.2-3.8-.3 1-1 1.8-1.8 2.3C15.6 6 14 4.2 12 3Z"/><path d="M8.5 13.5A4.5 4.5 0 1 0 12 21a4.5 4.5 0 0 0 3.5-7.5"/>',
   test:function(){return state.bestStreak>=7;}},
  {id:"primeiro-boleto-pago",title:"Primeiro boleto pago",desc:"Conta confirmada, sem esquecer.",
   icon:'<path d="M6 3h12v18l-2-1.6L14 21l-2-1.6L10 21l-2-1.6L6 21Z"/><polyline points="9 12 11.2 14.2 15 10"/>',
   test:function(){return state.bills.some(function(b){return b.status==="paga";});}},
  {id:"meta-atingida",title:"Meta atingida",desc:"Objetivo guardado por completo.",
   icon:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
   test:function(){return state.goals.some(function(g){return g.target>0&&g.saved>=g.target;});}},
  {id:"trinta-lancamentos",title:"30 lançamentos",desc:"O hábito pegou de vez.",
   icon:'<path d="M4 6h16M4 12h16M4 18h10"/><polyline points="16 17 18 19 21 15.5"/>',
   test:function(){return state.txs.length>=30;}}
];
function earnedAchievements(){
  return ACHIEVEMENTS.filter(function(a){ try{return a.test();}catch(e){return false;} })
    .map(function(a){return a.id;});
}
function seedAchievements(){
  deriveStreakFromTxs();
  if(!state.achievementsSeeded){
    state.achievements=earnedAchievements();
    state.achievementsSeeded=true;
  }
}
function checkAchievements(){
  if(!state.achievementsSeeded) return;
  var fresh=earnedAchievements().filter(function(id){return state.achievements.indexOf(id)<0;});
  if(!fresh.length) return;
  fresh.forEach(function(id){ state.achievements.push(id); });
  var first=ACHIEVEMENTS.find(function(a){return a.id===fresh[0];});
  toast("Conquista desbloqueada: "+(first?first.title:fresh[0])+"!");
  try{
    var confetti=window.__cfConfetti;
    if(confetti) confetti(window.innerWidth/2,window.innerHeight*0.4);
  }catch(e){}
}
function renderAchievements(){
  var list=$("achievementsList"), count=$("achievementsCount");
  if(count){
    var eff=effectiveStreak();
    count.textContent=state.achievements.length+" de "+ACHIEVEMENTS.length+" conquistas · sequência atual: "+
      eff+(eff===1?" dia":" dias")+(state.bestStreak>eff?" (recorde: "+state.bestStreak+")":"");
  }
  if(!list) return;
  list.innerHTML=ACHIEVEMENTS.map(function(a){
    var unlocked=state.achievements.indexOf(a.id)>=0;
    return '<div class="badge '+(unlocked?"unlocked":"locked")+'">'+
      '<span class="badge-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+a.icon+'</svg></span>'+
      '<strong>'+esc(a.title)+'</strong><small>'+esc(a.desc)+'</small>'+
      '<small>'+(unlocked?"Desbloqueada":"Ainda não")+'</small></div>';
  }).join("");
}
/* recorrentes: modelo mensal que lança sozinho quando vence o dia */
function maybeCreateRecurring(tx){
  var box=$("txRecurring");
  if(!box||!box.checked) return;
  box.checked=false;
  var rec={id:uid(),desc:tx.desc,value:tx.value,category:tx.category,type:tx.type,
    day:parseDate(tx.date).getDate(),who:tx.who||"Eu",
    lastGenerated:tx.date.slice(0,7),active:true};
  state.recurring.push(rec);
  tx.recurringId=rec.id;
}
function generateRecurring(){
  var now=new Date(), mk=monthKey(now);
  var lastDay=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  var created=[];
  state.recurring.forEach(function(rec){
    if(rec.active===false) return;
    if(rec.lastGenerated&&rec.lastGenerated>=mk) return;
    var day=Math.min(Math.max(1,rec.day||1),lastDay);
    if(now.getDate()<day) return;
    state.txs.push({id:uid(),type:rec.type||"gasto",desc:rec.desc,value:rec.value,
      date:mk+"-"+pad(day),category:rec.category||"Outros",fromBill:null,
      who:rec.who||"Eu",recurringId:rec.id});
    rec.lastGenerated=mk;
    created.push(rec);
  });
  if(created.length===1) toast("Lançamento recorrente do mês criado: "+created[0].desc+".");
  else if(created.length>1) toast(created.length+" lançamentos recorrentes do mês criados.");
  return created.length;
}
function renderRecurring(){
  var list=$("recurringList");
  if(!list) return;
  if(!state.recurring.length){
    list.innerHTML='<div class="empty">Nenhum lançamento recorrente ainda.<br>Marque “Repetir todo mês” ao lançar o aluguel, uma assinatura ou o salário — depois ele entra sozinho.</div>';
    return;
  }
  list.innerHTML=state.recurring.map(function(rec){
    var paused=rec.active===false;
    return '<div class="item"><div class="item-main"><div class="item-title">'+esc(rec.desc)+'</div>'+
      '<div class="item-meta"><span class="chip recurring">recorrente</span>'+
      '<span class="chip">'+(rec.type==="receita"?"Receita extra":esc(rec.category))+'</span>'+
      (paused?'<span class="chip overdue">pausado</span>':'')+
      'todo dia '+rec.day+(rec.who&&rec.who!=="Eu"?' · lançado por '+esc(rec.who):'')+'</div></div>'+
      '<div class="item-right"><div class="item-amount" style="color:'+(rec.type==="receita"?"var(--green)":"var(--red)")+'">'+
      (rec.type==="receita"?"+":"−")+" "+money(rec.value)+'</div>'+
      '<div class="actions"><button class="btn secondary small" data-rec-toggle="'+rec.id+'">'+(paused?"Retomar":"Pausar")+'</button>'+
      '<button class="btn danger small" data-rec-del="'+rec.id+'">Apagar</button></div></div></div>';
  }).join("");
}
document.addEventListener("click",function(e){
  var el=e.target.closest("[data-rec-toggle],[data-rec-del]");
  if(!el) return;
  var id=el.getAttribute("data-rec-toggle")||el.getAttribute("data-rec-del");
  var rec=state.recurring.find(function(r){return r.id===id;});
  if(!rec) return;
  if(el.hasAttribute("data-rec-toggle")){
    rec.active=rec.active===false?true:false;
    render();
    toast(rec.active?"Recorrente retomado: "+rec.desc+".":"Recorrente pausado: "+rec.desc+".");
  } else {
    if(!window.confirm("Apagar o recorrente “"+rec.desc+"”? Os lançamentos já criados continuam.")) return;
    state.recurring=state.recurring.filter(function(r){return r.id!==id;});
    render();
    toast("Recorrente apagado.");
  }
});
/* resumo do dia */
function renderDaySummary(c){
  var spend=$("daySpendValue"), billEl=$("dayNextBill"), billSub=$("dayNextBillSub");
  var streakEl=$("dayStreakValue"), streakSub=$("dayStreakSub"), flame=$("dayFlame");
  if(spend) spend.textContent=money(c.perDay);
  if(billEl){
    var pending=state.bills.filter(function(b){return b.status==="pendente";})
      .sort(function(a,b){return (a.due||"").localeCompare(b.due||"");});
    if(!pending.length){
      billEl.textContent="Nenhuma conta pendente";
      if(billSub) billSub.textContent="tudo em dia";
    } else {
      var b=pending[0], today=new Date(); today.setHours(0,0,0,0);
      var diff=Math.round((parseDate(b.due)-today)/86400000);
      billEl.innerHTML=esc(b.name)+' · <span class="money">'+money(b.value)+'</span>';
      if(billSub) billSub.textContent=(diff<0?"vencida há "+(-diff)+(-diff===1?" dia":" dias")
        :diff===0?"vence hoje":diff===1?"vence amanhã":"vence em "+diff+" dias")+" ("+fmtDate(b.due)+")";
    }
  }
  var eff=effectiveStreak();
  if(streakEl) streakEl.textContent=eff+(eff===1?" dia":" dias");
  if(streakSub) streakSub.textContent=eff===0?"lance algo hoje e comece a sequência"
    :eff===1?"primeiro dia — continue amanhã":"seguidos lançando. Não quebra!";
  if(flame) flame.classList.toggle("off",eff===0);
}
/* gráficos leves em SVG */
function renderDonut(){
  var box=$("catDonut");
  if(!box) return;
  var totals={};
  CATEGORIES.forEach(function(cat){totals[cat]=0;});
  state.txs.forEach(function(t){
    if(t.type==="gasto"&&inMonth(t.date)) totals[t.category]=(totals[t.category]||0)+t.value;
  });
  var rows=CATEGORIES.map(function(cat,i){return {cat:cat,total:totals[cat]||0,color:CAT_COLORS[i%CAT_COLORS.length]};})
    .filter(function(r){return r.total>0;})
    .sort(function(a,b){return b.total-a.total;});
  var total=rows.reduce(function(sum,r){return sum+r.total;},0);
  if(!total){
    box.innerHTML='<div class="empty">Sem gastos neste mês ainda.<br>Lance o primeiro gasto e veja para onde o dinheiro vai.</div>';
    return;
  }
  var C=2*Math.PI*80, offset=0;
  var segs=rows.map(function(r){
    var len=(r.total/total)*C;
    var seg='<circle class="donut-seg" cx="100" cy="100" r="80" stroke="'+r.color+'" '+
      'stroke-dasharray="'+Math.max(0,len-(rows.length>1?2:0)).toFixed(1)+' '+(C-len).toFixed(1)+'" '+
      'stroke-dashoffset="'+(-offset).toFixed(1)+'"><title>'+esc(r.cat)+': '+money(r.total)+'</title></circle>';
    offset+=len;
    return seg;
  }).join("");
  box.innerHTML='<div class="chart-wrap"><div class="donut-box">'+
    '<svg viewBox="0 0 200 200" role="img" aria-label="Gráfico de gastos por categoria">'+
    '<circle class="donut-seg" cx="100" cy="100" r="80" stroke="var(--surface2)"/>'+segs+'</svg>'+
    '<div class="donut-center"><span class="k">Gastos do mês</span><span class="v">'+money(total)+'</span></div></div>'+
    '<div class="chart-legend">'+rows.map(function(r){
      return '<div class="row"><span class="dot" style="background:'+r.color+'"></span>'+
        '<span class="name">'+esc(r.cat)+'</span><span class="val">'+money(r.total)+'</span>'+
        '<span class="pct">'+((r.total/total)*100).toFixed(0)+'%</span></div>';
    }).join("")+'</div></div>';
}
function renderMonthChart(c){
  var box=$("monthChart");
  if(!box) return;
  var range=c.range, days=range.days;
  var today=new Date(); today.setHours(0,0,0,0);
  var isCurrent=monthKey(today)===state.month;
  var lastDay=isCurrent?today.getDate():days;
  var byDay=[];
  for(var d=0;d<=days;d++) byDay[d]=0;
  var any=false;
  state.txs.forEach(function(t){
    if(t.type!=="gasto"||!inMonth(t.date)) return;
    var day=parseDate(t.date).getDate();
    byDay[day]+=t.value; any=true;
  });
  if(!any){
    box.innerHTML='<div class="empty">Sem gastos neste mês ainda.<br>O gráfico mostra seu gasto acumulado dia a dia contra o ritmo ideal.</div>';
    return;
  }
  var cumulative=[],run=0;
  for(var i=1;i<=lastDay;i++){ run+=byDay[i]; cumulative.push({day:i,value:run}); }
  var spendable=Math.max(0,c.spendable);
  var yMax=Math.max(run,spendable,1)*1.12;
  var W=640,H=220,padL=10,padR=10,padT=16,padB=28;
  function x(day){ return padL+(day-1)/Math.max(1,days-1)*(W-padL-padR); }
  function y(v){ return padT+(1-v/yMax)*(H-padT-padB); }
  var points=cumulative.map(function(p){return x(p.day).toFixed(1)+","+y(p.value).toFixed(1);}).join(" ");
  var area=padL+","+(H-padB)+" "+points+" "+x(lastDay).toFixed(1)+","+(H-padB);
  var pace=spendable>0
    ? '<polyline class="pace" points="'+x(1).toFixed(1)+","+y(spendable/days).toFixed(1)+" "+x(days).toFixed(1)+","+y(spendable).toFixed(1)+'"/>'
    : "";
  var last=cumulative[cumulative.length-1];
  box.innerHTML='<svg class="month-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gasto acumulado no mês">'+
    '<line class="axis" x1="'+padL+'" y1="'+(H-padB)+'" x2="'+(W-padR)+'" y2="'+(H-padB)+'"/>'+
    '<polygon class="spent-area" points="'+area+'"/>'+pace+
    '<polyline class="spent-line" points="'+points+'"/>'+
    '<circle class="today-dot" cx="'+x(last.day).toFixed(1)+'" cy="'+y(last.value).toFixed(1)+'" r="5"/>'+
    '<text x="'+padL+'" y="'+(H-8)+'">dia 1</text>'+
    '<text x="'+Math.min(W-70,x(last.day)-14).toFixed(1)+'" y="'+(H-8)+'">'+(isCurrent?"hoje (dia "+last.day+")":"dia "+last.day)+'</text>'+
    '<text x="'+(W-padR-38)+'" y="'+(H-8)+'">dia '+days+'</text>'+
    '<text x="'+padL+'" y="12">acumulado: '+money(last.value)+'</text></svg>'+
    '<p class="chart-note">Linha verde: seu gasto acumulado dia a dia.'+
    (spendable>0?" Linha tracejada: o ritmo ideal para fechar o mês dentro dos "+money(spendable)+" disponíveis para gastar.":" Informe sua renda em “Meu mês” para ver o ritmo ideal.")+'</p>';
}
/* busca/filtro + quem lançou (filtro e folha rápida) */
function syncWhoOptions(){
  var partner=state.partnerName;
  var filter=$("txFilterWho");
  if(filter){
    var cur=filter.value||"";
    var opts='<option value="">Todas as pessoas</option><option value="Eu">Eu</option>';
    if(partner) opts+='<option value="'+esc(partner)+'">'+esc(partner)+'</option>';
    if(filter.innerHTML!==opts) filter.innerHTML=opts;
    filter.value=(cur===""||cur==="Eu"||cur===partner)?cur:"";
    state.txFilterWho=filter.value;
  }
  var fabWho=$("fabWho"), fabWrap=$("fabWhoWrap");
  if(fabWho){
    var curFab=fabWho.value||"Eu";
    var fabOpts='<option value="Eu">Eu</option>';
    if(partner) fabOpts+='<option value="'+esc(partner)+'">'+esc(partner)+'</option>';
    if(fabWho.innerHTML!==fabOpts) fabWho.innerHTML=fabOpts;
    fabWho.value=(curFab==="Eu"||curFab===partner)?curFab:"Eu";
  }
  if(fabWrap) fabWrap.hidden=!partner;
}
if($("txSearch")) $("txSearch").addEventListener("input",function(){
  state.txQuery=this.value; renderTxs();
});
if($("txFilterCat")) $("txFilterCat").addEventListener("change",function(){
  state.txFilterCat=this.value; renderTxs();
});
if($("txFilterWho")) $("txFilterWho").addEventListener("change",function(){
  state.txFilterWho=this.value; renderTxs();
});
if($("txFilterClear")) $("txFilterClear").addEventListener("click",function(){
  state.txQuery=""; state.txFilterCat=""; state.txFilterWho="";
  if($("txSearch")) $("txSearch").value="";
  if($("txFilterCat")) $("txFilterCat").value="";
  if($("txFilterWho")) $("txFilterWho").value="";
  renderTxs();
});
/* folha de lançamento rápido (botão flutuante) */
function setFabType(type){
  state.fabType=type;
  if($("fabTypeGasto")) $("fabTypeGasto").setAttribute("aria-pressed",type==="gasto"?"true":"false");
  if($("fabTypeReceita")) $("fabTypeReceita").setAttribute("aria-pressed",type==="receita"?"true":"false");
  if($("fabCatWrap")) $("fabCatWrap").style.display=type==="gasto"?"":"none";
  if($("fabSubmit")) $("fabSubmit").textContent=type==="gasto"?"Adicionar gasto":"Adicionar receita";
}
function openSheet(){
  var sheet=$("quickSheet");
  if(!sheet) return;
  sheet.hidden=false;
  if($("fabDesc")) $("fabDesc").focus();
}
function closeSheet(){
  var sheet=$("quickSheet");
  if(sheet) sheet.hidden=true;
}
if($("fabLaunch")) $("fabLaunch").addEventListener("click",openSheet);
if($("sheetClose")) $("sheetClose").addEventListener("click",closeSheet);
if($("quickSheet")) $("quickSheet").addEventListener("click",function(e){ if(e.target===this) closeSheet(); });
document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheet(); });
if($("fabTypeGasto")) $("fabTypeGasto").addEventListener("click",function(){setFabType("gasto");});
if($("fabTypeReceita")) $("fabTypeReceita").addEventListener("click",function(){setFabType("receita");});
if($("fabForm")) $("fabForm").addEventListener("submit",function(e){
  e.preventDefault();
  var desc=$("fabDesc").value.trim(), value=num($("fabValue"));
  if(!desc||value<=0) return;
  state.txs.push({id:uid(),type:state.fabType,desc:desc,value:value,date:dateKey(new Date()),
    category:state.fabType==="gasto"?$("fabCat").value:"Outros",fromBill:null,
    who:($("fabWho")&&$("fabWho").value)||"Eu"});
  noteLaunch();
  $("fabDesc").value=""; $("fabValue").value="";
  closeSheet(); render();
  toast(state.fabType==="gasto"?"Gasto adicionado.":"Receita adicionada.");
});
function renderV12(c){
  checkAchievements();
  renderDaySummary(c);
  renderDonut();
  renderMonthChart(c);
  renderAchievements();
  renderRecurring();
  syncWhoOptions();
}
if($("fabCat")) fillCategories($("fabCat"));
if($("txFilterCat")){
  $("txFilterCat").innerHTML='<option value="">Todas as categorias</option>'+
    '<option value="receita">Receitas extras</option>'+
    CATEGORIES.map(function(cat){return '<option value="'+esc(cat)+'">'+esc(cat)+'</option>';}).join("");
}
seedAchievements();
generateRecurring();

/* A sincronização (lib/sync.ts) usa isto para aplicar o estado que veio
   da nuvem: troca os dados, atualiza os campos e redesenha SEM carimbar
   updatedAt nem subir de volta para a nuvem. */
(window as any).__cfApplyCloudState=function(json){
  try{
    var d=JSON.parse(json);
    if(!applyData(d)) return;
    lastSerialized=serializeState();
    try{ localStorage.setItem(STORAGE_KEY,lastSerialized); }catch(e){}
    if($("monthInput")) $("monthInput").value=state.month;
    if($("incomeInput")&&document.activeElement!==$("incomeInput")) $("incomeInput").value=state.income>0?state.income:"";
    if($("saveInput")&&document.activeElement!==$("saveInput")) $("saveInput").value=state.save>0?state.save:"";
    render();
  }catch(e){}
};

render();
}
