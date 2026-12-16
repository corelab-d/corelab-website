  const nav=document.getElementById('nav');
  const onScroll=()=>nav.classList.toggle('scrolled',window.scrollY>40);
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  const mb=document.getElementById('menuBtn');
  mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);nav.classList.add('scrolled')});
  nav.querySelectorAll('ul a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  // Carrusel de inmuebles
  document.querySelectorAll('.props').forEach(p=>{
    const t=p.querySelector('.props-track');
    p.querySelectorAll('.props-btn').forEach(b=>b.addEventListener('click',()=>{
      const card=t.querySelector('.prop'); const step=card?card.getBoundingClientRect().width+20:320;
      t.scrollBy({left:step*Number(b.dataset.dir),behavior:'smooth'});
    }));
  });

  // Raíz del sitio, para que el modal funcione también en las entradas del blog (subcarpetas)
  const BASE=document.querySelector('script[src*="assets/js/main.js"]').src.split('assets/js/main.js')[0];

  // ===== Modal "Agenda una asesoría" =====
  // Envío por correo vía FormSubmit (sin servidor). Destinatario principal + copia.
  // La primera solicitud dispara un correo de activación a leads.corelab@gmail.com que hay que confirmar una sola vez.
  const ASESORIA_ENDPOINT='https://formsubmit.co/ajax/leads.corelab@gmail.com';
  const ASESORIA_CC='rjennifer@cimaccarterainmobiliaria.com';
  (function(){
    const html=`
<dialog class="am" id="asesoriaModal" aria-labelledby="amTitle">
  <div class="am-box">
    <button type="button" class="am-x" aria-label="Cerrar">×</button>
    <aside class="am-side">
      <img src="${BASE}assets/img/cimac-logo-blanco.png" alt="CIMAC" class="am-logo">
      <h2 id="amTitle">Agenda una asesoría</h2>
      <p>Un asesor de CIMAC te contacta para conocer tu perfil y explicarte cómo funciona invertir en remates.</p>
      <ul>
        <li>Revisamos tus objetivos y tu monto de inversión.</li>
        <li>Te explicamos tiempos, riesgos y retorno esperado.</li>
        <li>Ves los papeles completos antes de firmar.</li>
      </ul>
    </aside>
    <form class="am-form" novalidate>
      <div class="am-step">
        <div class="am-row">
          <label>Nombre completo<input name="nombre" type="text" autocomplete="name" required></label>
        </div>
        <div class="am-row two">
          <label>Correo<input name="correo" type="email" autocomplete="email" required></label>
          <label>WhatsApp<input name="telefono" type="tel" autocomplete="tel" inputmode="tel" placeholder="10 dígitos" required pattern="[\\d\\s+\\(\\)\\-]{10,}"></label>
        </div>
        <div class="am-row">
          <label>¿Cuánto te gustaría invertir?
            <select name="monto" required>
              <option value="">Selecciona un rango</option>
              <option>$500 mil – $1 millón</option>
              <option>$1 – $3 millones</option>
              <option>$3 – $5 millones</option>
              <option>Más de $5 millones</option>
              <option>Aún no lo sé</option>
            </select>
          </label>
        </div>
        <fieldset class="am-row am-chips">
          <legend>¿Cómo prefieres que te contactemos?</legend>
          <label><input type="radio" name="contacto" value="WhatsApp" checked><span>WhatsApp</span></label>
          <label><input type="radio" name="contacto" value="Llamada"><span>Llamada</span></label>
          <label><input type="radio" name="contacto" value="Correo"><span>Correo</span></label>
        </fieldset>
        <div class="am-row">
          <label>Mensaje <small>(opcional)</small><textarea name="mensaje" rows="3" placeholder="Cuéntanos qué te interesa saber"></textarea></label>
        </div>
        <input type="text" name="_honey" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
        <label class="am-check"><input type="checkbox" name="privacidad" required><span>Acepto el <a href="${BASE}aviso-de-privacidad.html" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
        <p class="am-err" role="alert" hidden>Revisa los campos marcados.</p>
        <button type="submit" class="btn btn-primary am-send">Enviar solicitud <span class="arrow">→</span></button>
      </div>
      <div class="am-ok" hidden>
        <span class="am-ok-ic" aria-hidden="true">✓</span>
        <h3>¡Gracias! Recibimos tu solicitud.</h3>
        <p>Un asesor de CIMAC te contactará muy pronto por el medio que elegiste.</p>
        <button type="button" class="btn btn-ghost am-close2">Cerrar</button>
      </div>
    </form>
  </div>
</dialog>`;
    document.body.insertAdjacentHTML('beforeend',html);
    const dlg=document.getElementById('asesoriaModal'), form=dlg.querySelector('form');
    const open=e=>{if(e)e.preventDefault();nav.classList.remove('open');dlg.showModal();document.documentElement.classList.add('am-open');setTimeout(()=>form.nombre.focus(),60)};
    const close=()=>dlg.close();
    dlg.addEventListener('close',()=>document.documentElement.classList.remove('am-open'));
    dlg.querySelector('.am-x').addEventListener('click',close);
    dlg.querySelector('.am-close2').addEventListener('click',close);
    dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
    // Todos los botones "Agenda una asesoría" abren el modal
    document.querySelectorAll('a.btn, [data-open="asesoria"]').forEach(a=>{
      if(a.dataset.open==='asesoria'||/^\s*Agenda una asesor[ií]a/i.test(a.textContent)) a.addEventListener('click',open);
    });
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      let ok=true;
      form.querySelectorAll('[required]').forEach(f=>{const v=f.checkValidity();f.closest('label').classList.toggle('bad',!v);if(!v)ok=false});
      form.querySelector('.am-err').hidden=ok;
      if(!ok){form.querySelector('.bad input,.bad select')?.focus();return}
      const btn=form.querySelector('.am-send');btn.disabled=true;btn.firstChild.textContent='Enviando… ';
      const fd=Object.fromEntries(new FormData(form));
      if(fd._honey){btn.disabled=false;form.querySelector('.am-step').hidden=true;form.querySelector('.am-ok').hidden=false;return}
      const data={'Nombre':fd.nombre,'Correo':fd.correo,'WhatsApp':fd.telefono,'Monto a invertir':fd.monto,'Contacto preferido':fd.contacto,'Mensaje':fd.mensaje||'—','Página':location.href,
        _subject:'Nueva solicitud de asesoría · '+fd.nombre,_cc:ASESORIA_CC,_replyto:fd.correo,_template:'table',_captcha:'false'};
      try{
        if(ASESORIA_ENDPOINT){const r=await fetch(ASESORIA_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});const j=await r.json().catch(()=>({}));if(!r.ok||j.success==='false'||j.success===false)throw new Error(j.message||r.status)}
        else console.warn('[CIMAC] ASESORIA_ENDPOINT vacío: el formulario no se envió a ningún lado.',data);
        form.querySelector('.am-step').hidden=true;form.querySelector('.am-ok').hidden=false;form.reset();
      }catch(err){form.querySelector('.am-err').textContent='No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp.';form.querySelector('.am-err').hidden=false}
      finally{btn.disabled=false;btn.firstChild.textContent='Enviar solicitud '}
    });
    form.querySelectorAll('input,select').forEach(f=>f.addEventListener('input',()=>f.closest('label')?.classList.remove('bad')));
    dlg.addEventListener('close',()=>{form.querySelector('.am-step').hidden=false;form.querySelector('.am-ok').hidden=true;form.querySelector('.am-err').hidden=true});
  })();

/* Reproductor del blog: el video se carga al dar play */
document.querySelectorAll('.art-video').forEach(box=>{
  const b=box.querySelector('.art-play'); if(!b) return;
  b.addEventListener('click',()=>{
    let v;
    if(box.dataset.yt){
      v=document.createElement('iframe');
      v.src=`https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
      v.title=b.getAttribute('aria-label'); v.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; v.allowFullscreen=true;
      v.referrerPolicy='strict-origin-when-cross-origin';
    }else{
      v=document.createElement('video'); v.controls=true; v.playsInline=true; v.src=box.dataset.src;
    }
    const bg=b.querySelector('img'); bg.className='art-bg';
    box.classList.add('on'); b.replaceWith(bg,v); v.focus();
    if(v.play) v.play().catch(()=>{});
  });
});
