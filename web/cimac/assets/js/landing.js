/* CIMAC · Landings: formularios, pasos, UTMs, barra móvil, cuenta regresiva */
(function(){
  const CFG = window.CIMAC_LP || {crm:{},emailCopy:{}};
  const qs = new URLSearchParams(location.search);

  /* ---------- Atribución: guarda la primera visita con UTMs en la sesión ---------- */
  const KEYS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'];
  let attr={};
  try{attr=JSON.parse(sessionStorage.getItem('cimac_attr')||'{}')}catch(e){}
  if(KEYS.some(k=>qs.get(k))){attr={};KEYS.forEach(k=>{if(qs.get(k))attr[k]=qs.get(k)});attr.referrer=document.referrer||'';sessionStorage.setItem('cimac_attr',JSON.stringify(attr))}
  else if(!attr.referrer&&document.referrer&&!document.referrer.includes(location.host)){attr.referrer=document.referrer;sessionStorage.setItem('cimac_attr',JSON.stringify(attr))}

  /* ---------- Aparición suave ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  /* ---------- Conversión elegida (Masterclass, webinar, asesor…): cambia título y botón de los formularios ----------
     La elige la persona, un botón con data-goal, o el anuncio con ?cta=webinar */
  function setGoal(key){
    let on=null;
    document.querySelectorAll('.lf-tabs input').forEach(r=>{if(r.dataset.key===key){r.checked=true;on=r}});
    if(!on)return;
    const d=on.dataset;
    document.querySelectorAll('.lf').forEach(c=>{
      if(!c.querySelector('.lf-tabs'))return;
      c.querySelector('.lf-head h3').textContent=d.h;c.querySelector('.lf-head p').textContent=d.p;
      const l=c.querySelector('[data-btn-label]');if(l)l.textContent=d.btn;
    });
    document.querySelectorAll('[data-main-cta]').forEach(e=>e.textContent=d.btn);
    document.querySelectorAll('.lp-goal').forEach(b=>b.setAttribute('aria-pressed',b.dataset.goal===key));
  }
  document.querySelectorAll('.lf-tabs input').forEach(r=>r.addEventListener('change',()=>setGoal(r.dataset.key)));
  {
    const first=document.querySelector('.lf-tabs input:checked');
    if(first){setGoal(first.dataset.key);let q=(qs.get('cta')||window.LP_GOAL||'').toLowerCase();if(q==='ficha')q='expediente';if(q)setGoal(q)}
  }

  /* ---------- Botones que llevan al formulario ---------- */
  document.querySelectorAll('[data-goto-form]').forEach(b=>b.addEventListener('click',e=>{
    e.preventDefault();
    if(b.dataset.goal)setGoal(b.dataset.goal);
    const forms=[...document.querySelectorAll('.lf')];
    // el formulario más cercano a donde está la persona
    const mid=innerHeight/2;
    const target=forms.slice().sort((a,b)=>Math.abs(a.getBoundingClientRect().top-mid)-Math.abs(b.getBoundingClientRect().top-mid))[0];
    target.scrollIntoView({behavior:'smooth',block:'center'});
    setTimeout(()=>{const f=target.querySelector('.lf-step:not([hidden]) input:not([type=hidden]):not(.hp), input[type=text]');f&&f.focus({preventScroll:true})},700);
  }));

  /* ---------- Botón flotante / barra móvil: aparecen cuando no hay formulario a la vista ---------- */
  const floats=[...document.querySelectorAll('.mbar,.lp-dock')];
  if(floats.length){
    const vis=new Map();
    const watch=[...document.querySelectorAll('.lf,.learn-card')];const hero=document.querySelector('.hero');if(hero)watch.push(hero);
    const mo=new IntersectionObserver(es=>{es.forEach(e=>vis.set(e.target,e.isIntersecting));const show=![...vis.values()].some(Boolean);floats.forEach(f=>f.classList.toggle('show',show))},{threshold:.15});
    watch.forEach(w=>mo.observe(w));
  }

  /* ---------- Carrusel de inmuebles (igual que el home) ---------- */
  document.querySelectorAll('.props').forEach(p=>{
    const t=p.querySelector('.props-track');
    p.querySelectorAll('.props-btn').forEach(b=>b.addEventListener('click',()=>{
      const card=t.querySelector('.prop');const step=card?card.getBoundingClientRect().width+20:320;
      t.scrollBy({left:step*Number(b.dataset.dir),behavior:'smooth'});
    }));
  });

  /* ---------- Calculadora de retorno (diversifica-tu-capital) ---------- */
  document.querySelectorAll('[data-calc]').forEach(c=>{
    const r=c.querySelector('input[type=range]'),f=n=>'$'+Math.round(n).toLocaleString('en-US');
    const upd=()=>{const m=+r.value;
      c.querySelector('[data-m]').textContent=f(m);
      c.querySelector('[data-r]').textContent=f(m*.2)+' a '+f(m*.3);
      c.querySelector('[data-t]').textContent=f(m*1.2)+' a '+f(m*1.3);
      r.style.setProperty('--p',(m-r.min)/(r.max-r.min)*100+'%')};
    r.addEventListener('input',upd);upd();
    // el monto elegido se pasa al formulario
    c.querySelector('[data-calc-go]').addEventListener('click',()=>{
      const m=+r.value,i=m<=1e6?2:m<=3e6?3:m<=5e6?4:5;
      document.querySelectorAll('select[name=monto]').forEach(s=>{s.selectedIndex=i});
      (window.dataLayer=window.dataLayer||[]).push({event:'calculadora',calc_monto:m});
    });
  });

  /* ---------- Entrevistas: el video se reproduce aquí mismo, sin sacar a la persona de la página ---------- */
  document.querySelectorAll('.lp-vid[data-yt]').forEach(b=>b.addEventListener('click',()=>{
    const box=b.querySelector('.pr-img');if(!box||box.querySelector('iframe'))return;
    // solo un video a la vez
    document.querySelectorAll('.lp-vid iframe').forEach(f=>{const p=f.parentNode;p.innerHTML=p.dataset.poster||''});
    box.dataset.poster=box.innerHTML;
    const f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0&playsinline=1';
    f.title=b.getAttribute('aria-label')||'Video';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
    f.referrerPolicy='strict-origin-when-cross-origin';
    box.innerHTML='';box.appendChild(f);
    (window.dataLayer=window.dataLayer||[]).push({event:'video_play',video_id:b.dataset.yt});
  }));

  /* ---------- Cuenta regresiva (diseño evento) ---------- */
  document.querySelectorAll('[data-countdown]').forEach(cd=>{
    const t=Date.parse(cd.dataset.countdown);
    if(!t||t<Date.now()){cd.hidden=true;return}
    const set=(k,v)=>{const el=cd.querySelector('[data-'+k+']');if(el)el.textContent=String(v).padStart(2,'0')};
    const tick=()=>{let s=Math.max(0,Math.floor((t-Date.now())/1000));set('d',Math.floor(s/86400));s%=86400;set('h',Math.floor(s/3600));s%=3600;set('m',Math.floor(s/60));set('s',s%60)};
    tick();setInterval(tick,1000);
  });

  /* ---------- Validación ---------- */
  function validate(scope){
    let ok=true;
    scope.querySelectorAll('input[required],select[required]').forEach(f=>{
      if(f.type==='radio'){
        const group=scope.querySelectorAll('input[name="'+f.name+'"]');
        const v=[...group].some(r=>r.checked);
        const box=f.closest('.lf-opts,.lf-chips');box&&box.classList.toggle('bad',!v);
        if(!v)ok=false;return;
      }
      const v=f.checkValidity();
      const l=f.closest('label');l&&l.classList.toggle('bad',!v);
      if(!v)ok=false;
    });
    return ok;
  }

  /* ---------- Formularios ---------- */
  document.querySelectorAll('form.lf-form').forEach(form=>{
    let err=form.querySelector('.lf-err');
    const steps=[...form.querySelectorAll('.lf-step')];
    const card=form.closest('.lf');
    const bars=card?[...card.querySelectorAll('.lf-progress i')]:[];
    const stepn=card&&card.querySelector('.lf-stepn');
    let cur=0;
    const show=i=>{
      cur=i;steps.forEach((s,j)=>s.hidden=j!==i);
      bars.forEach((b,j)=>b.classList.toggle('on',j<=i));
      if(stepn)stepn.textContent='Paso '+(i+1)+' de '+steps.length;
      err=(steps[i]&&steps[i].querySelector('.lf-err'))||err; // el aviso del paso visible
      if(err)err.hidden=true;
    };
    if(steps.length)show(0);
    form.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{
      if(!validate(steps[cur])){if(err){err.textContent='Elige una opción para continuar.';err.hidden=false}return}
      show(Math.min(cur+1,steps.length-1));
      const f=steps[cur].querySelector('input[type=text],input[type=radio]');f&&f.focus({preventScroll:true});
    }));
    form.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>show(Math.max(cur-1,0))));

    // Mensajes que responden a la preocupación elegida
    form.querySelectorAll('input[data-calm]').forEach(r=>r.addEventListener('change',()=>{
      const box=form.querySelector('.lf-calm');if(!box)return;
      box.textContent=r.dataset.calm;box.classList.remove('on');void box.offsetWidth;box.classList.add('on');
    }));
    form.querySelectorAll('input,select').forEach(f=>f.addEventListener('input',()=>{f.closest('label')?.classList.remove('bad');f.closest('.lf-opts,.lf-chips')?.classList.remove('bad')}));

    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!validate(form)){
        if(err){err.textContent='Revisa los campos marcados.';err.hidden=false}
        // si el error está en un paso anterior, vuelve a él
        if(steps.length){const i=steps.findIndex(s=>s.querySelector('.bad'));if(i>-1&&i!==cur){show(i);if(err){err.textContent='Revisa los campos marcados.';err.hidden=false}}}
        form.querySelector('.bad input,.bad select')?.focus();return;
      }
      const fd=Object.fromEntries(new FormData(form));
      if(fd._hp){go(fd);return} // bot
      delete fd._hp;
      const btn=form.querySelector('[type=submit]');const label=btn.innerHTML;
      btn.disabled=true;btn.textContent='Enviando…';
      const lead=Object.assign({},fd,{
        landing:form.dataset.landing,segmento:form.dataset.segmento,
        variante:qs.get('v')||form.dataset.variante||'a',
        objetivo_campana:form.dataset.objetivo||'',
        pagina:location.origin+location.pathname,fecha:new Date().toISOString()
      },attr);
      try{
        const jobs=[];
        const hasCrm=!!(CFG.crm&&CFG.crm.endpoint), hasMail=!!(CFG.emailCopy&&CFG.emailCopy.enabled&&CFG.emailCopy.to);
        if(hasCrm){
          const isForm=CFG.crm.format==='form';
          jobs.push(fetch(CFG.crm.endpoint,{method:'POST',headers:Object.assign({'Content-Type':isForm?'application/x-www-form-urlencoded':'application/json','Accept':'application/json'},CFG.crm.headers||{}),body:isForm?new URLSearchParams(lead).toString():JSON.stringify(lead)})
            .then(r=>{if(!r.ok)throw new Error('CRM '+r.status)}));
        }else if(!hasMail){
          console.warn('[CIMAC] Sin CRM ni correo (assets/js/lp-config.js): el lead no se envió.',lead);
        }
        if(hasMail){
          const mail=Object.assign({},lead,{_subject:'Nuevo lead · '+lead.segmento+' · '+lead.nombre,_replyto:lead.correo,_template:'table',_captcha:'false'});
          if(CFG.emailCopy.cc)mail._cc=CFG.emailCopy.cc;
          // con CRM el correo es solo copia y no bloquea; sin CRM es el único destino y un fallo debe verse
          const send=fetch('https://formsubmit.co/ajax/'+CFG.emailCopy.to,{method:'POST',signal:(window.AbortSignal&&AbortSignal.timeout)?AbortSignal.timeout(40000):undefined,headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(mail)})
            .then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok||j.success==='false'||j.success===false)throw new Error('Correo: '+(j.message||r.status))});
          jobs.push(hasCrm?send.catch(()=>{}):send);
        }
        await Promise.all(jobs);
        (window.dataLayer=window.dataLayer||[]).push({event:'generate_lead',lead_landing:lead.landing,lead_segmento:lead.segmento,lead_interes:lead.interes||'',lead_monto:lead.monto||'',lead_variante:lead.variante});
        go(lead);
      }catch(ex){
        if(err){err.textContent='No pudimos enviar tus datos. Intenta de nuevo o escríbenos por WhatsApp.';err.hidden=false}
        btn.disabled=false;btn.innerHTML=label;
      }
    });

    function go(lead){
      try{sessionStorage.setItem('cimac_lead',JSON.stringify({nombre:(lead.nombre||'').split(' ')[0],interes:lead.interes||''}))}catch(e){}
      const v=qs.get('v');location.href=(form.dataset.thanks||'gracias/')+(v?'?v='+encodeURIComponent(v):'');
    }
  });

  /* ---------- Página de gracias: personaliza con el nombre ---------- */
  const tyName=document.querySelector('[data-ty-name]');
  if(tyName){try{const l=JSON.parse(sessionStorage.getItem('cimac_lead')||'{}');if(l.nombre)tyName.textContent=', '+l.nombre;
    document.querySelectorAll('[data-ty-if]').forEach(el=>{el.hidden=!!l.interes&&l.interes!==el.dataset.tyIf});
    (window.dataLayer=window.dataLayer||[]).push({event:'lead_thankyou_view'});}catch(e){}}
})();

/* Medición (GTM): clics a WhatsApp, teléfono, correo y enlaces externos */
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href]'); if(!a) return;
  const h=a.getAttribute('href')||''; let ev=null;
  if(/wa\.link|wa\.me|api\.whatsapp|whatsapp\.com/i.test(h)) ev='whatsapp_click';
  else if(h.startsWith('tel:')) ev='phone_click';
  else if(h.startsWith('mailto:')) ev='email_click';
  else if(/^https?:/i.test(h)&&a.host!==location.host) ev='outbound_click';
  if(ev)(window.dataLayer=window.dataLayer||[]).push({event:ev,link_url:a.href,link_text:(a.textContent||'').trim().slice(0,80)});
},true);
