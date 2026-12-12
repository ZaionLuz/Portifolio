import{A as e,E as t,k as n}from"./src-OAzm1f83.js";var r=`@page{size:80mm auto;margin:3mm}*{box-sizing:border-box}body{width:74mm;margin:0;font:12px/1.35 'Space Mono',monospace;color:#000}
h1{font:700 18px/1.1 sans-serif;text-align:center;margin:0}h2{font:700 15px sans-serif;margin:4px 0;text-align:center}.c{text-align:center}.r{text-align:right}
.row{display:flex;justify-content:space-between;gap:6px}.big{font-size:16px;font-weight:700}hr{border:0;border-top:1px dashed #000;margin:6px 0}
.it{font-size:15px;font-weight:700;margin-top:4px}.ob{padding-left:12px}.note{padding-left:12px;font-weight:700}`;function i(e){let t=document.createElement(`iframe`);Object.assign(t.style,{position:`fixed`,right:`0`,bottom:`0`,width:`0`,height:`0`,border:`0`}),document.body.appendChild(t);let n=t.contentDocument;n.open(),n.write(`<!doctype html><html><head><meta charset="utf-8"><style>${r}</style></head><body>${e}</body></html>`),n.close(),setTimeout(()=>{t.contentWindow?.focus(),t.contentWindow?.print(),setTimeout(()=>t.remove(),1500)},250)}var a=e=>e.replace(/[&<>]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`})[e]),o=()=>new Date().toLocaleString(`pt-BR`),s=e=>e.table?`MESA ${e.table.number}`:`${n[e.type].toUpperCase()} - ${e.customerName??`#`+e.id}`;function c(n,r,c,l={}){let u=n.items.filter(e=>e.status!==`CANCELED`).map(e=>`
    <div class="row"><span>${e.qty}x ${a(e.name)}</span><span>${t(e.unitPrice*e.qty)}</span></div>
    ${e.options.map(e=>`<div class="ob">${a(e.label)}</div>`).join(``)}`).join(``);i(`
    <h1>${a(c.name.toUpperCase())}</h1><div class="c">${a(c.address)}</div>${c.cnpj?`<div class="c">CNPJ ${a(c.cnpj)}</div>`:``}<hr>
    <h2>${l.preview?`CONFERÊNCIA DE CONTA`:`CONTA`} - ${a(s(n))}</h2>
    <div class="row"><span>Comanda #${n.id}</span><span>${n.people} pessoa(s)</span></div><div class="row"><span>Garçom: ${a(n.waiter.name)}</span><span>${o()}</span></div><hr>
    ${u}<hr>
    <div class="row"><span>Subtotal</span><span>${t(r.subtotal)}</span></div>
    ${r.discount?`<div class="row"><span>Desconto</span><span>-${t(r.discount)}</span></div>`:``}
    ${r.service?`<div class="row"><span>Serviço (${n.serviceRate/100}%) opcional</span><span>${t(r.service)}</span></div>`:``}
    ${r.couvert?`<div class="row"><span>Couvert</span><span>${t(r.couvert)}</span></div>`:``}
    <div class="row big"><span>TOTAL</span><span>${t(r.total)}</span></div>
    ${l.split&&l.split.length>1?`<hr><div>Divisão:</div>${l.split.map((e,n)=>`<div class="row"><span>Pessoa ${n+1}</span><span>${t(e)}</span></div>`).join(``)}`:``}
    ${l.payments?.length?`<hr>${l.payments.map(n=>`<div class="row"><span>${e[n.method]}</span><span>${t(n.amount)}</span></div>`).join(``)}
      ${l.payments.some(e=>e.change)?`<div class="row"><span>Troco</span><span>${t(l.payments.reduce((e,t)=>e+(t.change??0),0))}</span></div>`:``}`:``}
    <hr><div class="c">Documento sem valor fiscal</div><div class="c">Obrigado pela parada! Volte sempre.</div><div class="c">BR-304, a parada certa no meio do caminho</div>`)}function l(e){i(`
    <h2>${a(e.sector.name.toUpperCase())}</h2><h1>${a(e.label.toUpperCase())}</h1>
    <div class="row"><span>Pedido ${e.id} / Cmd #${e.order.id}</span><span>${new Date(e.createdAt).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})}</span></div>
    <div>Garçom: ${a(e.order.waiter.name)}</div><hr>
    ${e.items.filter(e=>e.status!==`CANCELED`).map(e=>`<div class="it">${e.qty}x ${a(e.name)}</div>
      ${e.options.map(e=>`<div class="ob">${a(e.label)}</div>`).join(``)}${e.notes?`<div class="note">** ${a(e.notes)} **</div>`:``}`).join(``)}
    <hr><div class="c">${o()}</div>`)}function u(e){i(e)}export{u as n,l as r,c as t};