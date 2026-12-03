/* Sell Products AI — post-purchase code: video/image-ads upsells, finalize + hand-off, launch sequence
   (SEO, $199 video ads, add-ons), payment-return handlers, done screen, and the AI employees offer.
   Loaded by index.html (spLoadPost) when the visitor reaches the product picker, or at boot on a payment/
   email deep link, so the landing page no longer parses this before its first screen. Shares the page's
   global scope: everything here can call the funnel's functions and vice versa once loaded. */

/* ============================================================
   VIDEO ADS UPSELL — shown once the $1 charge clears
   ============================================================ */
let upsellRan = false;

function runUpsell(){
  if(upsellRan) return; upsellRan = true;

  const name = (dsBuild && dsBuild.store_name) || (chosen && chosen.name) || 'your store';
  document.getElementById('upStoreName').textContent = name;
  document.getElementById('upStoreName2').textContent = name;

  if(UPSELL_VIDEO && UPSELL_VIDEO.player){
    document.getElementById('upVideo').innerHTML =
      '<vturb-smartplayer id="vid-' + UPSELL_VIDEO.player + '" style="display:block;margin:0 auto;width:100%">' +
      '<div style="position:relative;width:100%;padding:56.25% 0 0;background:#000"></div></vturb-smartplayer>';
    const s = document.createElement('script');
    s.src = 'https://scripts.converteai.net/' + UPSELL_VIDEO.account + '/players/' + UPSELL_VIDEO.player + '/v4/player.js';
    s.async = true;
    document.head.appendChild(s);
  }

  initAudio(); playTada();
  confettiBurst(window.innerWidth/2, 130, 90);
}

/* ---- IMAGE-ADS upsell: 10 ad mockups generated live from their product ----
   No pre-made assets needed: every template is the product's real photo,
   name and price poured into a distinct ad layout. Works for every product
   in the catalogue automatically. */
let upsellAdsRan = false;
function adTemplates(p){
  const wasN  = Math.ceil(Number(p.price) * 1.8) - 0.01;
  const save  = Math.max(5, Math.round((1 - p.price / wasN) * 100));
  const price = Number(p.price).toFixed(2);
  const was   = wasN.toFixed(2);
  const name  = p.name;
  const img   = h => p.image
    ? '<img class="bg' + (h ? ' half' : '') + '" src="' + p.image + '" alt="">'
    : '<div class="bge' + (h ? ' half' : '') + '">' + (p.emoji || '📦') + '</div>';
  return [
    // 1 · bold flash-sale
    {cls:'', html: img() + '<div class="shade"></div><div class="cx"><div class="k">Today only</div><div class="h xl" style="color:var(--gold)">' + save + '% OFF</div><div class="p">' + name + '</div><span class="shop">SHOP NOW</span></div>'},
    // 2 · clean minimal
    {cls:'', html: '<div style="position:absolute;inset:0;background:#F7F5F0"></div>' + img(true) + '<div class="cx" style="color:#141414"><div class="h">Meet ' + name + '.</div><div class="p" style="opacity:.65">$' + price + ' · Free shipping</div><span class="shop" style="background:#141414;color:#fff">SHOP NOW</span></div>'},
    // 3 · dark luxe
    {cls:'', html: '<div style="position:absolute;inset:0;background:#0B0B0F"></div>' + img(true) + '<div class="cx"><div class="k" style="color:var(--gold)">Treat yourself</div><div class="h">The upgrade you didn\'t know you needed.</div><span class="shop" style="background:var(--gold);color:#241500">SHOP $' + price + '</span></div>'},
    // 4 · urgency restock
    {cls:'', html: img() + '<div class="shade top"></div><div class="cx topx"><span class="pill" style="background:#EF4444;color:#fff">🔔 BACK IN STOCK</span><div class="h" style="margin-top:8px">' + name + ' is going fast.</div><div class="p">Get yours before it sells out again.</div></div>'},
    // 5 · benefits checklist
    {cls:'', html: '<div style="position:absolute;inset:0;background:linear-gradient(160deg,#1D4ED8,#0B1322)"></div><div class="cx center"><div class="h" style="margin-bottom:8px">' + name + '</div><div class="p">✓ Free fast shipping<br>✓ 30-day returns<br>✓ ' + save + '% off today</div><span class="shop">GET YOURS</span></div>'},
    // 6 · price anchor
    {cls:'', html: img() + '<div class="shade"></div><div class="cx center"><div class="k">Limited-time price</div><div class="h xl"><s style="opacity:.55;font-size:1rem">$' + was + '</s> $' + price + '</div><span class="pill" style="background:#22C55E;color:#04140A;margin-top:6px">SAVE ' + save + '%</span></div>'},
    // 7 · gift angle
    {cls:'', html: img() + '<div class="shade"></div><div class="cx"><span class="pill" style="background:#fff;color:#141414">🎁 GIFT-READY</span><div class="h" style="margin-top:8px">The gift they\'ll actually use.</div><div class="p">' + name + ' · $' + price + '</div></div>'},
    // 8 · new drop
    {cls:'', html: '<div style="position:absolute;inset:0;background:#101010"></div>' + img(true) + '<div class="cx"><div class="k" style="color:#7CF0A9">● Just landed</div><div class="h xl" style="font-size:1.25rem">NEW DROP</div><div class="p">' + name + ' — now $' + price + '</div></div>'},
    // 9 · story format
    {cls:'story', html: img() + '<div class="shade"></div><div class="cx"><div class="k">Story · 9:16</div><div class="h">' + name + '</div><div class="p">' + save + '% off — this week only</div><span class="shop">SHOP NOW ↗</span></div>'},
    // 10 · playful hook
    {cls:'', html: '<div style="position:absolute;inset:0;background:linear-gradient(160deg,#F4E8D8,#EAD9F2)"></div>' + img(true) + '<div class="cx" style="color:#1A1425"><div class="h">Your cart called. It wants this.</div><div class="p" style="opacity:.7">$' + price + ' · free shipping today</div><span class="shop" style="background:#1A1425;color:#fff">OKAY FINE →</span></div>'}
  ];
}

function runUpsellAds(){
  if(upsellAdsRan) return; upsellAdsRan = true;
  if(!chosen){ try{ chosen = JSON.parse(localStorage.getItem('spai_chosen') || 'null'); }catch(e){} }
  const p = chosen || PRODUCTS[0] || FALLBACK_PRODUCTS[0];
  document.getElementById('adsProdName').textContent = p.name;
  document.getElementById('adsProdName2').textContent = p.name;

  // Preferred visual: the AI-generated pack shot for THIS product (cached
  // server-side, one generation per product ever). Falls back silently to
  // the built-in mockup strip if it isn't ready or the key isn't set.
  fetch('/api/adpack?fast=1&product=' + encodeURIComponent(p.name))
    .then(r => r.json())
    .then(j => {
      if(!(j && j.ready && j.src)) return;
      const pack = document.getElementById('adsPack');
      pack.innerHTML = '<img src="' + j.src + '" alt="Preview of your 10-ad pack">';
      pack.style.display = 'block';
      document.getElementById('adsStrip').style.display = 'none';
      document.getElementById('adsDots').style.display = 'none';
      document.getElementById('adsSub').innerHTML = 'A store only makes sales when people see it. Ten scroll-stopping ads, made for your product, sized for Facebook &amp; Instagram — here\'s a peek at the pack 👇';
    })
    .catch(() => {});

  const T = adTemplates(p);
  const strip = document.getElementById('adsStrip');
  strip.innerHTML = T.map((t, i) => '<div class="ad ' + t.cls + '">' + t.html + '<span class="num">AD ' + (i + 1) + '/10</span></div>').join('');
  const dots = document.getElementById('adsDots');
  dots.innerHTML = T.map((_, i) => '<i' + (i === 0 ? ' class="on"' : '') + '></i>').join('');
  const dEls = [...dots.children];
  strip.addEventListener('scroll', () => {
    const max = strip.scrollWidth - strip.clientWidth;
    const i = max > 0 ? Math.round(strip.scrollLeft / max * (T.length - 1)) : 0;
    dEls.forEach((d, k) => d.classList.toggle('on', k === i));
  }, {passive:true});

  // gentle auto-tour through the ads until they take over
  let touched = false;
  strip.addEventListener('pointerdown', () => { touched = true; }, {once:true});
  let ai = 0;
  const tour = setInterval(() => {
    if(touched || current !== 's-upsell-ads'){ clearInterval(tour); return; }
    ai = (ai + 1) % T.length;
    strip.scrollTo({ left: ai * 202, behavior: 'smooth' });
  }, 2300);

  initAudio(); playTada();
  confettiBurst(window.innerWidth / 2, 130, 90);
}

/* Both answers hand the buyer to DropStart, which records the sale either way
   — "yes" is forwarded on to the video-ads checkout first. */
function upsellHandoff(extra){
  const q = [];
  if(dsPaidCs) q.push('cs=' + encodeURIComponent(dsPaidCs));
  if(!dsPaidCs && dsBuild) q.push('store=' + encodeURIComponent(dsBuild.project_id));
  if(DS_TEST) q.push('test=' + encodeURIComponent(DS_TEST)); // keep the hand-off on test keys
  q.push(extra);
  window.location.href = DS_HANDOFF + '?' + q.filter(Boolean).join('&');
}

let upsellBusy = false;
function upsellYes(){
  if(upsellPreviewMode){ showToast('👀','Preview mode — checkout is off'); return; }
  if(upsellBusy) return;
  spLog('upsell_click');
  initAudio(); playCoin(); vibrate([15,50,15]);
  // $49 image-ads pack: TRUE one-click — /api/upsell49 charges the card saved
  // by the $1 purchase off-session. Only if that fails (declined / needs
  // authentication) does the embedded checkout popup open as a fallback.
  if(UPSELL_ADS){
    upsellBusy = true;
    let prodName = chosen && chosen.name;
    if(!prodName){ try{ prodName = (JSON.parse(localStorage.getItem('spai_chosen') || 'null') || {}).name; }catch(e){} }
    const ub = document.querySelector('#s-upsell-ads .cta');
    if(ub) ub.textContent = 'Processing… ⏳';
    fetch('/api/upsell49', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ cs: dsPaidCs || '', project_id: (dsBuild && dsBuild.project_id) || '',
        product: prodName || '' }) // → charge metadata → /api/adsorder knows what to design
    })
    .then(r=>r.json())
    .then(j=>{
      if(j && j.ok && j.charged && j.pi){
        // Charged in one click — celebrate and settle, no checkout UI at all.
        playTada(); confettiBurst(window.innerWidth/2, window.innerHeight*0.4, 120);
        showToast('🎉','You got the 10-ad pack!');
        window.dsFire && window.dsFire('Purchase', { value: UPSELL_ADS_PRICE, currency: 'USD', txid: j.pi },
          'upsell49_' + ((dsBuild && dsBuild.project_id) || j.pi));
        spLog('paid_upsell', (dsBuild && dsBuild.project_id) || '');
        spLead('videoads', j.email || userEmail || null, j.pi); // → AC list 7 (bridge verifies via Stripe)
        try{ localStorage.setItem('spai_ads_cs', j.pi); }catch(e){}
        fetch('/api/adsorder?cs=' + encodeURIComponent(j.pi) + '&make=1').catch(()=>{}); // warm ad #1
        upsellBusy = false;
        setTimeout(ulGo, 900); // next: Unlimited AI Stores
        return;
      }
      if(j && j.ok && j.client_secret){
        // saved card couldn't be charged silently → embedded checkout fallback
        upsellBusy = false;
        if(ub) ub.textContent = 'Yes! Send Me All 10 Ads — $' + UPSELL_ADS_PRICE;
        return dsOpenPay(j.client_secret, j.publishable_key, false);
      }
      throw new Error(j && j.status || 'upsell49');
    })
    .catch(()=>{ upsellBusy = false; ulGo(); }); // never trap them — on to the next step
    return;
  }
  // $299 video-ads pack: same proven rail as the $49 — /api/upsell299 charges
  // the card saved by the $20 unlock off-session in ONE CLICK; only if that
  // fails (declined / needs authentication) does the embedded checkout popup
  // open, returning to ?upsold=1 which dsResumeAfterUpsell() settles.
  upsellBusy = true;
  let prodName299 = chosen && chosen.name;
  if(!prodName299){ try{ prodName299 = (JSON.parse(localStorage.getItem('spai_chosen') || 'null') || {}).name; }catch(e){} }
  const vb = document.querySelector('#s-upsell .cta');
  if(vb) vb.textContent = 'Processing… ⏳';
  fetch('/api/upsell299', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ cs: dsPaidCs || '', project_id: (dsBuild && dsBuild.project_id) || '',
      product: prodName299 || '' })
  })
  .then(r=>r.json())
  .then(j=>{
    if(j && j.ok && j.charged && j.pi){
      // Charged in one click — celebrate and settle, no checkout UI at all.
      playTada(); confettiBurst(window.innerWidth/2, window.innerHeight*0.4, 120);
      showToast('🎉','5 custom video ads are being made for you!');
      window.dsFire && window.dsFire('Purchase', { value: 299, currency: 'USD', txid: j.pi },
        'upsell299_' + ((dsBuild && dsBuild.project_id) || j.pi));
      spLog('paid_upsell', (dsBuild && dsBuild.project_id) || '');
      spLead('videopack', j.email || userEmail || null, j.pi); // → "SPAI Video Pack" list (five-video buyers)
      dsFinalize({ upsell_cs: j.pi }); // record the $299 with the unlock
      return;
    }
    if(j && j.ok && j.client_secret){
      // saved card couldn't be charged silently → embedded checkout fallback
      upsellBusy = false;
      if(vb) vb.textContent = 'Yes! I want 5 Video ads created for my product';
      return dsOpenPay(j.client_secret, j.publishable_key, false);
    }
    throw new Error(j && j.status || 'upsell299');
  })
  .catch(()=>{ upsellBusy = false; dsFinalize({ upsell: 0 }); }); // never trap them — settle & continue
}

function upsellNo(e){
  if(e) e.preventDefault();
  if(upsellPreviewMode){ showToast('👀','Preview mode — nothing happens'); return; }
  spLog('upsell_decline');
  if(UPSELL_ADS){ ulGo(); return false; } // next: Unlimited AI Stores
  // Legacy VSL decline: settle the sale (unlock the store) and land on the
  // final page with the "set up on Shopify" link. dsFinalize handles it.
  dsFinalize({ upsell: 0 });
}

/* Settle a completed purchase: unlock the store, record the sale (+ the $299 if
   upsell_cs is passed), get the sell-domain go-live link, and land on s-done. */
function dsFinalize(extra, attempt){
  const body = Object.assign({ cs: dsPaidCs || '' }, extra || {});
  if(DS_TEST) body.test = DS_TEST;
  if(!body.cs){
    // No base session on hand (shouldn't happen post-payment) — fall back to the
    // hand-off if we at least know the build, else just show the done page.
    if(dsBuild && dsBuild.project_id){
      window.location.href = DS_HANDOFF + '?store=' + encodeURIComponent(dsBuild.project_id) + (DS_TEST ? '&test=' + encodeURIComponent(DS_TEST) : '');
      return;
    }
    agGate(); return;
  }
  fetch(DS_API + '/finalize', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify(body)
  })
  .then(r=>r.json())
  .then(function(j){
    if(j && j.ok && j.resume_url){ dsResumeUrl = j.resume_url; agGate(); }
    else dsFinalizeFailed(extra, attempt);
  }, function(){ dsFinalizeFailed(extra, attempt); });
}
/* One automatic retry before giving up (finalize can be repeated safely). Only the second failure logs finalize_fail and takes the direct hand-off
   fallback; a single hiccup no longer sends the buyer there (Nov 23: a failed finalize ended on /start for one buyer). */
function dsFinalizeFailed(extra, attempt){
  if(!attempt){
    try{ spLog('finalize_retry', (dsBuild && dsBuild.project_id) || ''); }catch(e){}
    setTimeout(function(){ dsFinalize(extra, 1); }, 1500);
    return;
  }
  // Finalize refused twice (e.g. a session it didn't create) — the buyer still
  // paid, so route go-live through the direct hand-off and raise a flag.
  spLog('finalize_fail', (dsBuild && dsBuild.project_id) || '');
  if(dsBuild && dsBuild.project_id) dsResumeUrl = DS_HANDOFF + '?store=' + encodeURIComponent(dsBuild.project_id) + (DS_TEST ? '&test=' + encodeURIComponent(DS_TEST) : '');
  agGate();
}

/* ============================================================
   LAUNCH SEQUENCE — post-purchase flow logic
   ============================================================ */

function lsApplyNames(){
  const prod = (chosen && chosen.name) || 'your product';
  const brand = (dsBuild && dsBuild.store_name) || prod.split(' ')[0] || 'Your store';
  document.querySelectorAll('.lsBrand').forEach(e=>e.textContent = brand);
  document.querySelectorAll('.lsBrandUp').forEach(e=>e.textContent = String(brand).toUpperCase());
  document.querySelectorAll('.lsName').forEach(e=>e.textContent = prod);
  document.querySelectorAll('.lsNameLower').forEach(e=>e.textContent = prod.toLowerCase());
  document.querySelectorAll('.lsSlug').forEach(e=>e.textContent = slugOf(brand) || 'yourstore');
}

/* Which launch sequence: the AI team when /api/hire says a hire can go through (hiring open and the
   DropStart side configured), otherwise the previous SEO → video → ads sequence. Asked the moment the
   launch screen opens; an unanswered or failed check keeps the previous sequence. */
let AG_READY = false, agReadyAsked = false, agReadyP = null;
/* The one-at-a-time AI employee sequence is OFF in the funnel: after the $20 every buyer gets
   SEO ($29) → 10 image ads ($19) → Unlimited AI Stores ($39) → done. The employees stay available
   from the members area and the hire page. Flip to true to let /api/hire pick the team sequence again. */
const SP_TEAM_IN_FUNNEL = false;
function agCheckReady(){
  if(!SP_TEAM_IN_FUNNEL){ agReadyAsked = true; AG_READY = false; return (agReadyP = agReadyP || Promise.resolve()); }
  if(agReadyAsked) return agReadyP; agReadyAsked = true;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
  agReadyP = fetch('/api/hire', { credentials:'same-origin', signal: ctl.signal }).then(r => r.json())
    .then(j => { AG_READY = !!(j && j.ok && j.funnel_ready); }).catch(() => {}).finally(() => clearTimeout(t));
  return agReadyP;
}
function lsBegin(){ try{ spLog('launch_flow', AG_READY ? 'team' : 'classic'); }catch(e){} go(AG_READY ? 's-agents' : 's-seo'); }
function lsEnterLaunch(){
  agCheckReady();
  lsApplyNames();
  document.querySelectorAll('#s-launch1 .sysrow').forEach((r,i)=>
    setTimeout(()=>{ r.classList.add('show'); if(i===3){ playPop(1.2); vibrate(12); } }, 320 + i*430));
  initAudio(); playTada();
  confettiBurst(window.innerWidth/2, 140, 90);
  spLog('screen', 's-launch1');
}

let lsScanRan = false;
function lsSeoScan(){
  if(lsScanRan) return; lsScanRan = true;
  lsApplyNames();
  ls199Warm(); // load the VSL player one screen early so the video starts instantly
  const lines = document.querySelectorAll('#s-seo .scanline');
  lines.forEach((d,i)=>setTimeout(()=>{ d.classList.add('show'); playPop(1 + i*.15); }, 250 + i*600));
  setTimeout(()=>{
    const you = document.getElementById('serpYou');
    you.classList.add('show');
    playDing(); vibrate([15,40,15]);
    const r = you.getBoundingClientRect();
    sparkBurst(r.left + r.width/2, r.top + r.height/2, '#FFC93C');
  }, 250 + 4*600 + 450);
}

let lsSeoBusy = false;
function lsSeoBuy(btn){
  if(upsellPreviewMode){ showToast('👀','Preview mode — checkout is off'); return; }
  if(lsSeoBusy) return; lsSeoBusy = true;
  spLog('seo_click');
  initAudio(); playCoin(); vibrate([15,50,15]);
  btn.textContent = 'Processing… ⏳';
  fetch('/api/addons', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ cs: dsPaidCs || '', items: ['seo_boost'] })
  })
  .then(r=>r.json())
  .then(j=>{
    lsSeoBusy = false;
    if(j && j.ok && (j.charged || j.already)){
      playTada(); flashPulse();
      const r = btn.getBoundingClientRect();
      coinCannon(r.left + r.width/2, r.top);
      confettiBurst(window.innerWidth/2, window.innerHeight*0.4, 90);
      showToast('🔎','SEO Boost added to your store!');
      if(j.charged){
        window.dsFire && window.dsFire('Purchase', { value: 29, currency: 'USD', txid: j.pi }, 'seo_' + (dsPaidCs || ''));
        spLog('paid_seo', (dsBuild && dsBuild.project_id) || '');
      }
      setTimeout(()=>go('s-upsell-ads'), 900);
      return;
    }
    // declined / error — never trap them, keep the sequence moving
    spLog('seo_fail', (j && j.status) || '');
    showToast('⚠️','Couldn’t add SEO Boost — continuing');
    setTimeout(()=>go('s-upsell-ads'), 700);
  })
  .catch(()=>{ lsSeoBusy = false; spLog('seo_fail','network'); go('s-upsell-ads'); });
}
function lsSeoSkip(e){
  if(e) e.preventDefault();
  spLog('seo_skip');
  go('s-upsell-ads');
  return false;
}

/* ---- LAUNCH STEP 2 · $199 "5 Done-For-You Video Ads" VSL (vturb) ----
   Sold by the video; the button is a TRUE one-click on the saved card via
   /api/upsell199 (same rail as the $49/$299). No → the $49 image-ads step. */
let ls199ScriptOn = false, ls199PlayerOn = false, ls199Busy = false;
const LS199_PLAYER_SRC = 'https://scripts.converteai.net/3a8aba91-b169-4e7a-99d8-473e149dd22d/players/6aa07bf8fa5c342cdfb78b5a/v4/player.js';
function ls199Warm(){
  // Preloads ONLY — never executes the player. The vturb player boots (and
  // autoplays AUDIO) the instant its script runs and finds the element, even
  // on a hidden screen, so the script itself waits for ls199Start().
  if(ls199ScriptOn) return; ls199ScriptOn = true;
  try{
    window._plt = window._plt || (performance && performance.timeOrigin ? performance.timeOrigin + performance.now() : Date.now());
    const pre = [
      ['preload','script', LS199_PLAYER_SRC],
      ['preload','script','https://scripts.converteai.net/lib/js/smartplayer-wc/v4/smartplayer.js'],
      ['preload','fetch','https://cdn.converteai.net/3a8aba91-b169-4e7a-99d8-473e149dd22d/6aa07b7105f8112d55c42a75/main.m3u8'],
      ['dns-prefetch','','https://cdn.converteai.net'],
      ['dns-prefetch','','https://scripts.converteai.net'],
      ['dns-prefetch','','https://images.converteai.net'],
      ['dns-prefetch','','https://license.vturb.com']
    ];
    pre.forEach(([rel,as,href])=>{ const l=document.createElement('link'); l.rel=rel; if(as) l.as=as; l.href=href; document.head.appendChild(l); });
  }catch(e){}
}
function ls199Start(){
  // Runs on ENTERING s-vsl199: the preloaded script executes instantly and
  // the player boots while its screen is actually visible.
  ls199Warm();
  if(ls199PlayerOn) return; ls199PlayerOn = true;
  try{
    const s = document.createElement('script');
    s.src = LS199_PLAYER_SRC; s.async = true;
    document.head.appendChild(s);
  }catch(e){}
}
function ls199Kill(){
  // Leaving the VSL for good (one-way flow) — remove the player so its audio
  // can never bleed into the next screen.
  try{ const el = document.getElementById('vid-6aa07bf8fa5c342cdfb78b5a'); if(el) el.remove(); }catch(e){}
}
function ls199Hush(){
  // Best-effort pause (embedded-checkout fallback opens OVER the screen).
  try{
    const el = document.getElementById('vid-6aa07bf8fa5c342cdfb78b5a');
    if(!el) return;
    [el, el.shadowRoot].forEach(root=>{
      if(root && root.querySelectorAll) root.querySelectorAll('video,audio').forEach(v=>{ try{ v.pause(); }catch(e){} });
    });
  }catch(e){}
}
function ls199Buy(btn){
  if(upsellPreviewMode){ showToast('👀','Preview mode — checkout is off'); return; }
  if(ls199Busy) return; ls199Busy = true;
  spLog('upsell_click','vsl199');
  initAudio(); playCoin(); vibrate([15,50,15]);
  btn.textContent = 'Processing… ⏳';
  let prodName = chosen && chosen.name;
  if(!prodName){ try{ prodName = (JSON.parse(localStorage.getItem('spai_chosen') || 'null') || {}).name; }catch(e){} }
  fetch('/api/upsell199', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ cs: dsPaidCs || '', project_id: (dsBuild && dsBuild.project_id) || '',
      product: prodName || '' })
  })
  .then(r=>r.json())
  .then(j=>{
    ls199Busy = false;
    if(j && j.ok && j.charged && j.pi){
      playTada(); flashPulse();
      confettiBurst(window.innerWidth/2, window.innerHeight*0.4, 120);
      showToast('🎬','5 custom video ads are being made for you!');
      window.dsFire && window.dsFire('Purchase', { value: 199, currency: 'USD', txid: j.pi },
        'upsell199_' + ((dsBuild && dsBuild.project_id) || j.pi));
      spLog('paid_upsell', 'vsl199');
      spLead('videopack', j.email || userEmail || null, j.pi); // → "SPAI Video Pack" list (NOT list 7 — that's the $49 image pack)
      ls199Kill();
      setTimeout(()=>go('s-upsell-ads'), 900);
      return;
    }
    if(j && j.ok && j.client_secret){
      // saved card couldn't be charged silently → embedded checkout fallback
      ls199Hush();
      btn.textContent = 'Yes! Send Me My 5 Video Ads — $199 🎬';
      return dsOpenPay(j.client_secret, j.publishable_key, false);
    }
    // declined / error — never trap them, keep the sequence moving
    spLog('upsell_decline', 'vsl199_fail_' + ((j && j.status) || ''));
    showToast('⚠️','Couldn’t add the video pack — continuing');
    ls199Kill();
    setTimeout(()=>go('s-upsell-ads'), 700);
  })
  .catch(()=>{ ls199Busy = false; ls199Kill(); go('s-upsell-ads'); });
}
function ls199No(e){
  if(e) e.preventDefault();
  if(upsellPreviewMode){ showToast('👀','Preview mode — nothing happens'); return; }
  spLog('upsell_decline','vsl199');
  ls199Kill();
  go('s-upsell-ads');
  return false;
}

const lsPicked = [];
function lsTick(cb, item, amt){
  const card = cb.closest('.addon');
  card.classList.toggle('on', cb.checked);
  initAudio();
  if(cb.checked){
    lsPicked.push({ item, amt });
    const r = card.getBoundingClientRect();
    sparkBurst(r.left + r.width/2, r.top + r.height/2, '#FFC93C');
    playCoin();
  }else{
    const i = lsPicked.findIndex(p=>p.item===item); if(i>-1) lsPicked.splice(i,1);
    playPop(.7);
  }
  const sum = lsPicked.reduce((s,p)=>s+p.amt,0);
  document.getElementById('addonsBtn').textContent = sum ? ('Add These to My Launch — $' + sum + ' ⚡') : 'Continue →';
  document.getElementById('addonsNote').textContent = sum
    ? ('One click charges a one-time $' + sum + ' to your card on file · 30-day money-back guarantee')
    : 'Nothing selected — no extra charge';
  vibrate(10);
}

let lsAddonsBusy = false;
function lsAddonsGo(){
  if(upsellPreviewMode){ showToast('👀','Preview mode — checkout is off'); return; }
  if(lsAddonsBusy) return;
  if(!lsPicked.length){ spLog('addons_skip'); dsFinalize({}); return; }
  lsAddonsBusy = true;
  const btn = document.getElementById('addonsBtn');
  btn.textContent = 'Processing… ⏳';
  const items = lsPicked.map(p=>p.item);
  const sum = lsPicked.reduce((s,p)=>s+p.amt,0);
  initAudio(); playCoin();
  fetch('/api/addons', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ cs: dsPaidCs || '', items })
  })
  .then(r=>r.json())
  .then(j=>{
    lsAddonsBusy = false;
    if(j && j.ok && (j.charged || j.already)){
      playTada(); flashPulse(); coinRain(1400);
      confettiBurst(window.innerWidth/2, window.innerHeight*0.35, 110);
      showToast('🎉', items.length + ' add-on' + (items.length>1?'s':'') + ' added!');
      if(j.charged){
        window.dsFire && window.dsFire('Purchase', { value: (j.amount ? j.amount/100 : sum), currency: 'USD', txid: j.pi }, 'addons_' + (dsPaidCs || ''));
        spLog('paid_addons', items.join(','));
      }
      if(items.includes('unlimited_stores')){
        try{ localStorage.setItem('spai_unlimited', '1'); }catch(e){}
        showToast('♾️','Unlimited stores unlocked — come back anytime!');
      }
      if(items.includes('profit_emails') && j.pi){
        // remember the order + kick generation now so the pack is ready
        // by the time they open their delivery page from s-done
        try{ localStorage.setItem('spai_emails_cs', j.pi); }catch(e){}
        fetch('/api/emailpack?cs=' + encodeURIComponent(j.pi)).catch(()=>{});
        spLead('emails', userEmail || null, j.pi); // → %EMAILS_LINK% + SPAI Email Pack list (delivery email)
      }
      setTimeout(()=>dsFinalize({}), 1100);
      return;
    }
    spLog('addons_fail', (j && j.status) || '');
    showToast('⚠️','Couldn’t add those — continuing to go-live');
    setTimeout(()=>dsFinalize({}), 700);
  })
  .catch(()=>{ lsAddonsBusy = false; spLog('addons_fail','network'); dsFinalize({}); });
}

/* Send the buyer to finish on the sell domain (Shopify go-live). */
function dsGoSetup(e){
  if(e) e.preventDefault();
  if(dsResumeUrl){ window.location.href = dsResumeUrl; }
}

/* Swap the quiz start for the "payment received" interstitial (and back).
   Called synchronously by the resume handlers so the landing screen never
   flashes while a verification request is in flight. */
function payWait(on){
  const land = document.getElementById('s-landing');
  const wait = document.getElementById('s-paywait');
  if(on){ land.classList.remove('active'); wait.classList.add('active'); current = 's-paywait'; }
  else  { wait.classList.remove('active'); land.classList.add('active'); current = 's-landing'; }
}

/* Verify-with-retry behind the s-paywait loader. The buyer has ALREADY paid
   (Stripe only redirects to the return_url after the charge completes), so we
   NEVER send them back to the funnel: keep the loader up while the charge settles
   (automatic_tax can lag a few seconds) and only after real exhaustion show a
   reassuring "still confirming" card. Replaces the old single check that ran
   payWait(false) -> the funnel's first screen on any hiccup. TG13280. */
function dsVerifyLoop(doFetch, isPaid, onPaid, opts){
  opts = opts || {};
  var maxMs = opts.maxMs || 45000, stepMs = opts.stepMs || 1500, t0 = Date.now(), done = false;
  (function attempt(){
    if(done) return;
    Promise.resolve().then(doFetch).then(function(j){
      if(done) return;
      // Mark done BEFORE onPaid + wrap it, so a throw in the success handler can
      // never re-enter the loop (no duplicate analytics / retry storm). TG13280.
      if(isPaid(j)){ done = true; try{ onPaid(j); }catch(e){ try{ spLog('verify_onpaid_err', String(e && e.message || e).slice(0,80)); }catch(_){} } return; }
      if(Date.now() - t0 >= maxMs){ done = true; dsPayConfirmSlow(); return; }
      setTimeout(attempt, stepMs);
    }).catch(function(){
      if(done) return;
      if(Date.now() - t0 >= maxMs){ done = true; dsPayConfirmSlow(); return; }
      setTimeout(attempt, stepMs);
    });
  })();
}

/* Couldn't confirm in-page within the window — the payment DID go through, so
   reassure and point to email instead of dumping the buyer back to the funnel. */
function dsPayConfirmSlow(){
  var wait = document.getElementById('s-paywait');
  if(wait){
    var h = wait.querySelector('h2'), p = wait.querySelector('.sub');
    if(h) h.textContent = 'Payment received — finishing up';
    if(p) p.textContent = 'This is taking a moment to confirm on Stripe’s side — your payment went through. Check your email for your store link; it’ll arrive shortly.';
    wait.classList.add('active');
  }
  var land = document.getElementById('s-landing'); if(land) land.classList.remove('active');
  current = 's-paywait';
}

/* Coming back from the $20 one-time checkout (OUR Stripe): …/?paid20=1&cs=….
   Verify on our account, then continue exactly like the $1 path — upsell next. */
function dsResumeAfterPayment20(){
  const q = new URLSearchParams(location.search);
  if(q.get('paid20') !== '1') return false;
  const cs = q.get('cs') || '';
  if(!cs) return false;
  payWait(true);
  // Poll the verify behind the loader — never bounce to the funnel while the
  // charge settles (automatic_tax can lag a few seconds). TG13280.
  dsVerifyLoop(
    function(){ return fetch('/api/unlock20?verify=' + encodeURIComponent(cs)).then(r=>r.json()); },
    function(j){ return !!(j && j.paid); },
    function(j){
      window.dsFire && window.dsFire('Purchase', { value: (j.amount ? j.amount / 100 : 20), currency: 'USD', txid: cs },
        'purchase_' + (j.project_id || cs));
      window.spBuyLead && window.spBuyLead(cs, j.project_id || cs);
      spLog('paid_20', j.project_id || '');
      spLead('unlocked', j.email || null, cs); // → AC list 6 + SPAI Subscribers (bridge verifies via Stripe)
      dsPaidCs = cs;
      try{ localStorage.setItem('spai_cs20', cs); }catch(e){}
      try{ dsBuild = JSON.parse(localStorage.getItem('ds_build') || 'null'); }catch(e){}
      if(!dsBuild && j.project_id) dsBuild = { ok:true, project_id: Number(j.project_id) };
      if(!chosen){ try{ chosen = JSON.parse(localStorage.getItem('spai_chosen') || 'null'); }catch(e){} }
      // Launch sequence entry: "you're not done yet" screen first.
      if(FASTPAY && UPSELL_ADS){ dsPostPayEnter(); return; }   // no "Begin Launch Sequence" screen (go() runs from s-paywait)
      const upScreen = UPSELL_ADS ? 's-launch1' : 's-upsell';
      document.getElementById('s-paywait').classList.remove('active');
      document.getElementById('s-landing').classList.remove('active');
      document.getElementById(upScreen).classList.add('active');
      current = upScreen; setBar(upScreen); updateBack(); onEnter(upScreen);
    }
  );
  return true;
}

/* Coming back from the $1 checkout: Stripe returns to
   …/?paid=1&cs={CHECKOUT_SESSION_ID}. Pick the build back up and show the
   upsell rather than restarting the quiz. */
function dsResumeAfterPayment(){
  const q = new URLSearchParams(location.search);
  if(q.get('paid') !== '1') return false;

  const cs = q.get('cs') || '';
  // A bare ?paid=1 (or a made-up cs) must NOT open the upsell — only a real,
  // server-verified paid session does. No cs → not a genuine return; fall
  // through to the normal quiz. TG11793.
  if(!cs) return false;
  payWait(true); // no quiz flash while the charge verifies

  const body = { cs };
  if(DS_TEST) body.test = DS_TEST;
  // Poll the verify behind the loader — never bounce to the funnel. TG13280.
  dsVerifyLoop(
    function(){ return fetch(DS_API + '/verify-checkout', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body)
    }).then(r=>r.json()); },
    function(j){ return !!(j && j.ok && j.paid && j.project_id); },
    function(j){
      // Meta Purchase for the $1 unlock — SAME onceKey as the /store page fires, so
      // whichever the buyer reaches, Meta counts it once. Fired here off the
      // server-VERIFIED paid session (bulletproof, tied to the Stripe event).
      window.dsFire && window.dsFire('Purchase', { value: 20, currency: 'USD', txid: cs }, 'purchase_' + j.project_id);
      window.spBuyLead && window.spBuyLead(cs, j.project_id);
      spLog('paid_1dollar', j.project_id);
      spLead('unlocked', null, cs); // → AC list 6 (bridge re-verifies the session server-side)
      if(j.unlocked){ /* already fully done — nothing to upsell */ }
      dsPaidCs = cs;
      dsBuild  = { ok:true, project_id: j.project_id };
      dsStatus = { ready:true, store_name: j.store_name };
      try{ localStorage.setItem('ds_build', JSON.stringify(dsBuild)); }catch(e){}
      // the page reloaded across checkout — bring the picked product back for the upsell
      if(!chosen){ try{ chosen = JSON.parse(localStorage.getItem('spai_chosen') || 'null'); }catch(e){} }
      const upScreen = UPSELL_ADS ? 's-upsell-ads' : 's-upsell';
      document.getElementById('s-paywait').classList.remove('active');
      document.getElementById('s-landing').classList.remove('active');
      document.getElementById(upScreen).classList.add('active');
      current = upScreen; setBar(upScreen); updateBack(); onEnter(upScreen);
    }
  );
  return true; // we've claimed the ?paid param either way (don't also run ?resume)
}

/* Returning from the $299 video-ads checkout: …/?upsold=1&cs=<base>&upsell_cs=<299>.
   Settle both (unlock + record the $299) and land on the final page. */
function dsResumeAfterUpsell(){
  const q = new URLSearchParams(location.search);
  if(q.get('upsold') !== '1') return false;
  const cs = q.get('cs') || '';
  if(!cs) return false;
  payWait(true); // no quiz flash while finalize runs (go('s-done') transitions from here)
  try{ dsBuild = JSON.parse(localStorage.getItem('ds_build') || 'null'); }catch(e){}
  dsPaidCs = cs;
  // Meta Purchase for the $299 upsell — same onceKey as the /store page, deduped.
  if(dsBuild && dsBuild.project_id && q.get('upsell_cs')){
    window.dsFire && window.dsFire('Purchase', { value: UPSELL_ADS ? UPSELL_ADS_PRICE : 299, currency: 'USD', txid: q.get('upsell_cs') }, 'upsell_purchase_' + dsBuild.project_id);
    spLog('paid_upsell', dsBuild.project_id);
    spLead('videoads', null, q.get('upsell_cs')); // → AC list 7 only if the $299 session verifies as PAID
  }
  dsFinalize({ upsell_cs: q.get('upsell_cs') || '' }); // → s-done with the setup link
  return true;
}

/* Returning from the $49 image-ads checkout: …/?upsold49=1&cs=<base>&upsell_cs=<49>.
   The $49 session lives on OUR Stripe account — verify it there, record the
   sale, then settle the store unlock exactly like the decline path. */
function dsResumeAfterUpsell49(){
  const q = new URLSearchParams(location.search);
  if(q.get('upsold49') !== '1') return false;
  const cs = q.get('cs') || '';
  const ucs = q.get('upsell_cs') || '';
  if(!cs) return false;
  payWait(true); // no quiz flash while finalize runs (go('s-done') transitions from here)
  try{ dsBuild = JSON.parse(localStorage.getItem('ds_build') || 'null'); }catch(e){}
  dsPaidCs = cs;
  if(ucs){
    fetch('/api/upsell49?verify=' + encodeURIComponent(ucs))
      .then(r=>r.json())
      .then(j=>{
        if(!(j && j.paid)) return; // unpaid bounce-back → just settle the store below
        window.dsFire && window.dsFire('Purchase', { value: UPSELL_ADS_PRICE, currency: 'USD', txid: ucs },
          'upsell49_' + ((dsBuild && dsBuild.project_id) || ucs));
        spLog('paid_upsell', (dsBuild && dsBuild.project_id) || '');
        spLead('videoads', j.email || null, ucs); // → AC list 7 (bridge verifies via Stripe)
        // Fulfillment: remember the order id and kick the first generation —
        // the buyer gets their /ads?cs=<order> link by email, not on s-done
        // (the thank-you page stays focused on Shopify setup).
        try{ localStorage.setItem('spai_ads_cs', ucs); }catch(e){}
        fetch('/api/adsorder?cs=' + encodeURIComponent(ucs) + '&make=1').catch(()=>{});
      })
      .catch(()=>{});
  }
  ulGo(); // next: Unlimited AI Stores (the return leg lands there, then finalize)
  return true;
}

/* Returning from the $199 five-video checkout fallback:
   …/?upsold199=1&cs=<base>&upsell_cs=<199>. Verify on our Stripe, record the
   sale, then re-enter the launch sequence at the $49 image-ads step. */
function dsResumeAfterUpsell199(){
  const q = new URLSearchParams(location.search);
  if(q.get('upsold199') !== '1') return false;
  const cs = q.get('cs') || '';
  const ucs = q.get('upsell_cs') || '';
  if(!cs) return false;
  payWait(true);
  try{ dsBuild = JSON.parse(localStorage.getItem('ds_build') || 'null'); }catch(e){}
  dsPaidCs = cs;
  if(ucs){
    fetch('/api/upsell199?verify=' + encodeURIComponent(ucs))
      .then(r=>r.json())
      .then(j=>{
        if(!(j && j.paid)) return; // unpaid bounce-back → just continue the sequence
        window.dsFire && window.dsFire('Purchase', { value: 199, currency: 'USD', txid: ucs },
          'upsell199_' + ((dsBuild && dsBuild.project_id) || ucs));
        spLog('paid_upsell', 'vsl199');
        spLead('videopack', j.email || null, ucs); // → "SPAI Video Pack" list (NOT list 7 — that's the $49 image pack)
      })
      .catch(()=>{});
  }
  document.getElementById('s-paywait').classList.remove('active');
  document.getElementById('s-landing').classList.remove('active');
  document.getElementById('s-upsell-ads').classList.add('active');
  current = 's-upsell-ads'; setBar('s-upsell-ads'); updateBack(); onEnter('s-upsell-ads');
  return true;
}

/* Returning from a "$1 to unlock" reminder email: …/?resume={project_id}.
   Pull the built store back from DropStart and drop them on its preview with
   the $1 button — no need to re-take the quiz. If they already paid, send them
   straight to their store. */
/* Returning lead from a reminder email: …/?pick=1&email=<their email>.
   They opted in but never bought — skip the quiz entirely and drop them
   straight on the product selector. With the email on the link they also
   skip the email screen after choosing (pickChoose handles that). */
function dsPickFromEmail(){
  const q = new URLSearchParams(location.search);
  if(q.get('pick') !== '1') return false;
  pickLinkMode = true;
  const em = String(q.get('email') || '').trim().toLowerCase();
  if(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){
    userEmail = em;
    try{
      const lead = JSON.parse(localStorage.getItem('spai_lead') || '{}');
      lead.email = em;
      localStorage.setItem('spai_lead', JSON.stringify(lead));
    }catch(e){}
  }
  spLog('pick_link', em ? 'with_email' : 'bare');
  // give the live catalogue a beat to load so real product photos show
  setTimeout(()=>{
    document.getElementById('s-landing').classList.remove('active');
    document.getElementById('s-pick').classList.add('active');
    current = 's-pick'; setBar('s-pick'); updateBack(); onEnter('s-pick');
  }, 1000);
  return true;
}

/* "Sell this one" from a Products-of-the-Day email:
   …/?p=<featuredProductId>&email=<their email>.
   Skip the quiz AND the picker — build the store around that ONE product right
   away, then play the build animation → preview → unlock. The product is
   resolved on our backend from featured_product_id (durable), so the link keeps
   working long after the email was sent, unlike a cached trending_id. TG12577. */
function dsSellFromEmail(){
  const q = new URLSearchParams(location.search);
  const pid = parseInt(q.get('p') || '', 10);
  if(!(pid > 0)) return false;
  sellProductId = pid;
  pickLinkMode = true;

  const em = String(q.get('email') || '').trim().toLowerCase();
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
  if(hasEmail){
    userEmail = em;
    try{
      const lead = JSON.parse(localStorage.getItem('spai_lead') || '{}');
      lead.email = em; localStorage.setItem('spai_lead', JSON.stringify(lead));
    }catch(e){}
  }
  spLog('sell_link', hasEmail ? 'with_email' : 'bare');

  // Cosmetic only — the real store name comes back from the build. But show the
  // emailed product's own PHOTO + name + profit on the "reserved for you" card now.
  // The photo is deterministic from pid (/featured-main/<pid>/3x2) so set it as the
  // card icon immediately; the name + profit live in the live catalogue (card
  // image_card holds /featured-main/<pid>/, label = name, price/cost = profit),
  // which loads AFTER boot — so fill those the moment it arrives. Never leave the
  // demo placeholder (icon/name/profit) showing. TG13325 + TG13331 (product image as icon).
  const dsSellImg = DS_ASSET_ORIGIN + '/start/featured-main/' + pid + '/3x2';
  const dsSellCard = () => {
    try{ return (PRODUCTS||[]).find(c => c && c.image && c.image.indexOf('/featured-main/'+pid+'/') !== -1) || null; }
    catch(e){ return null; }
  };
  const dsApplySellCard = (card) => {
    if(!card) return;
    if(card.name){
      if(chosen) chosen.name = card.name;
      ['pName','cName','doneName'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = card.name; });
    }
    if(chosen){ if(card.price!=null) chosen.price = card.price; if(card.cost!=null) chosen.cost = card.cost; }
    const profit = (Number(card.price)||0) - (Number(card.cost)||0);
    if(profit > 0){ const el = document.getElementById('cProfit'); if(el) el.textContent = '💰 $'+profit.toFixed(2)+' profit per sale'; }
  };
  chosen = { name: '', image: dsSellImg, emoji: '📦' };
  // the real product photo as the reserve-card icon — deterministic, no catalogue needed
  const dsThumbEl = document.getElementById('cThumb');
  if(dsThumbEl) dsThumbEl.innerHTML = '<img src="' + dsSellImg + '" alt="">';
  // name + profit as soon as the catalogue is in (or immediately if already loaded)
  const dsCard0 = dsSellCard();
  if(dsCard0){ dsApplySellCard(dsCard0); }
  else if(typeof dsCatalogReady !== 'undefined' && dsCatalogReady){ dsCatalogReady.then(() => dsApplySellCard(dsSellCard())); }

  if(hasEmail){
    startRealBuild();   // posts featured_product_id → builds around this product
    go('s-build');
  } else {
    go('s-email');      // no email on the link — collect it, then the normal submit builds
  }
  return true;
}

function dsResumeFromEmail(){
  const q = new URLSearchParams(location.search);
  const pid = q.get('resume');
  if(!pid || !/^\d+$/.test(pid)) return false;

  const fresh = () => fetch(DS_API + '/status/' + encodeURIComponent(pid)).then(r=>r.json());
  // the <head> script already asked (and redirects an unlocked store itself); reuse its answer
  (window.__dsEarlyResume || fresh())
    .then(j=>{
      if(!j || !j.ok) return;                 // unknown store — leave the quiz as-is
      if(j.unlocked && j.resume_url){ if(!window.__dsResumeGone) window.location.href = j.resume_url; return; }
      dsBuild  = { ok:true, project_id: Number(pid) };
      dsStatus = { ready:true, store_name: j.store_name, preview_image: j.preview_image };
      try{ localStorage.setItem('ds_build', JSON.stringify(dsBuild)); }catch(e){}
      document.getElementById('s-landing').classList.remove('active');
      document.getElementById('s-preview').classList.add('active');
      current = 's-preview'; setBar('s-preview'); updateBack(); onEnter('s-preview');
    })
    .catch(()=>{});
  return true;
}

/* ============================================================
   DONE
   ============================================================ */
let doneRan = false;
function runDone(){
  if(doneRan) return; doneRan = true;
  const nm = (dsStatus && dsStatus.store_name) || (dsBuild && dsBuild.store_name) || (chosen ? chosen.name : 'new');
  document.getElementById('doneName').textContent = nm;
  document.getElementById('doneEmail').textContent = userEmail || 'your inbox';

  // Post-payment (we have a sell-domain resume link): swap the "what's next"
  // framing for the finish-on-Shopify button, and hide the pre-payment risk copy.
  if(dsResumeUrl){
    const setup = document.getElementById('doneSetup');
    const note  = document.getElementById('doneSetupNote');
    const risk  = document.getElementById('doneRisk');
    const step2 = document.getElementById('dn2');
    if(setup) setup.style.display = 'block';
    if(note)  note.style.display = 'block';
    if(risk)  risk.style.display = 'none';
    if(step2) step2.style.display = 'none'; // the $1 unlock is already done
    const h = document.querySelector('#s-done h2');
    if(h) h.innerHTML = 'Your <span class="gold-text">' + nm + '</span> store is ready! 🎉';
    const sub = document.querySelector('#s-done .sub');
    if(sub) sub.textContent = 'One last step:';
  }

  // Purchased deliverables — durable access links right on the final screen,
  // so fulfillment never depends on the delivery email alone.
  let adsCs = '', emCs = '';
  try{ adsCs = localStorage.getItem('spai_ads_cs') || ''; }catch(e){}
  try{ emCs = localStorage.getItem('spai_emails_cs') || ''; }catch(e){}
  if((adsCs || emCs) && !document.getElementById('doneGoods')){
    const d = document.createElement('div');
    d.id = 'doneGoods';
    d.style.cssText = 'background:var(--card);border:1px solid rgba(255,201,60,.35);border-radius:16px;padding:4px 16px;margin:14px 0 4px;text-align:left';
    let rows = '';
    if(adsCs) rows += '<div style="display:flex;align-items:center;gap:9px;padding:11px 0;font-size:.85rem;font-weight:700">🎯 Your 10 image ads<a href="/ads?cs=' + encodeURIComponent(adsCs) + '" target="_blank" style="margin-left:auto;color:var(--gold);font-size:.76rem;font-weight:800;text-decoration:none">Open →</a></div>';
    if(emCs) rows += '<div style="display:flex;align-items:center;gap:9px;padding:11px 0;font-size:.85rem;font-weight:700;' + (adsCs ? 'border-top:1px solid var(--line)' : '') + '">✉️ Your 10 profit emails<a href="/emails?cs=' + encodeURIComponent(emCs) + '" target="_blank" style="margin-left:auto;color:var(--gold);font-size:.76rem;font-weight:800;text-decoration:none">Open →</a></div>';
    d.innerHTML = rows;
    const sub = document.querySelector('#s-done .sub');
    if(sub) sub.insertAdjacentElement('afterend', d);
    else document.getElementById('s-done').appendChild(d);
  }

  playTada();
  confettiBurst(window.innerWidth/2, 140, 120);
  coinCannon(window.innerWidth/2, window.innerHeight*0.3);
  ['dn1','dn2','dn3'].forEach((id,i)=>{
    const el = document.getElementById(id);
    if(el && el.style.display !== 'none') setTimeout(()=>{ el.classList.add('in'); playPop(0.8+i*0.15); }, 500+i*450);
  });
}



/* ============================================================
   UNLIMITED AI STORES — $39 once, every store after this one is free. After the image ads, before go-live.
   Same rail as the launch add-ons (/api/addons, card on file); the purchase carries metadata.unlimited=1,
   which is what the free-reclaim path recognises.
   ============================================================ */
const UL = { price: 39, busy:false, paid:false, entered:false, timers:[] };
function ulGo(){
  if(current === 's-paywait'){ // return leg: swap the loader for the step without touching the landing screen
    document.getElementById('s-paywait').classList.remove('active');
    document.getElementById('s-unlimited').classList.add('active');
    current = 's-unlimited'; setBar('s-unlimited'); updateBack(); onEnter('s-unlimited'); return;
  }
  go('s-unlimited');
}
function ulEnter(){
  lsApplyNames();
  try{ const p = agProduct(); const img = document.getElementById('ulMineImg');
    if(img && p){ if(p.image && /^(https:\/\/|img\/)/.test(p.image)){ img.innerHTML = '<img src="' + p.image.replace(/"/g,'') + '" alt="">'; } else if(p.emoji){ img.textContent = p.emoji; } }
    const nm = document.getElementById('ulMineName'); if(nm && p && p.name) nm.textContent = p.name;
    const br = document.getElementById('ulMineBrand'); const bn = document.querySelector('#ulMine .lsSlug'); if(br && bn && bn.textContent && bn.textContent !== 'yourstore') br.textContent = bn.textContent.replace(/-/g,' ').replace(/\b\w/g, c => c.toUpperCase());
    const pr = document.getElementById('ulMinePrice'); if(pr && p && p.price) pr.textContent = Number(p.price).toFixed(2); }catch(e){}
  try{ spLog('unlimited_view'); }catch(e){}
  if(UL.entered) return; UL.entered = true;
  const cards = [...document.querySelectorAll('#ulStage .ul-card')];
  cards.forEach((c, i) => UL.timers.push(setTimeout(() => { c.classList.add('in'); if(i > 0) c.classList.add('building'); try{ playPop(1 + i * .1); }catch(e){} }, 150 + i * 220)));
  cards.slice(1).forEach((c, i) => UL.timers.push(setTimeout(() => { c.classList.remove('building'); c.classList.add('live'); const b = c.querySelector('.ul-badge'); if(b) b.textContent = 'LIVE'; try{ playPop(1.3 + i * .1); }catch(e){} }, 1500 + i * 650)));
  UL.timers.push(setTimeout(() => { document.getElementById('ulMore').classList.add('in'); document.getElementById('ulMath').classList.add('in'); try{ playDing(); vibrate([15, 40, 15]); }catch(e){} }, 1500 + 3 * 650 + 100));
}
function ulDone(){ dsFinalize({}); }
function ulNo(e){
  if(e) e.preventDefault();
  try{ spLog('unlimited_skip'); }catch(e2){}
  ulDone(); return false;
}
function ulYes(btn){
  if(UL.paid) return ulDone();
  try{ spLog('unlimited_click'); }catch(e){}
  if(upsellPreviewMode){ showToast('👀', 'Preview — Unlimited AI Stores would be added here for $' + UL.price + ' one-time.'); return; }
  if(UL.busy) return; UL.busy = true;
  btn.disabled = true; btn.textContent = 'Unlocking… ⏳';
  const reset = () => { UL.busy = false; btn.disabled = false; btn.textContent = 'Unlock Unlimited Stores — $' + UL.price + ' ♾️'; };
  initAudio(); playCoin();
  fetch('/api/addons', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ cs: dsPaidCs || '', items: ['unlimited_stores'] }) })
  .then(r => r.json())
  .then(j => {
    if(j && j.ok && (j.charged || j.already)){
      UL.paid = true; UL.busy = false;
      try{ playTada(); flashPulse(); coinRain(1400); confettiBurst(window.innerWidth / 2, window.innerHeight * .35, 110); }catch(e){}
      if(j.charged){
        window.dsFire && window.dsFire('Purchase', { value: (j.amount ? j.amount / 100 : UL.price), currency: 'USD', txid: j.pi }, 'addons_' + (dsPaidCs || ''));
        spLog('unlimited_paid', (dsBuild && dsBuild.project_id) || '');
      } else spLog('unlimited_paid', 'already');
      try{ localStorage.setItem('spai_unlimited', '1'); }catch(e){}
      btn.textContent = 'Unlimited unlocked ✓';
      showToast('♾️', 'Unlimited stores unlocked — come back anytime!');
      setTimeout(ulDone, 1300); return;
    }
    spLog('unlimited_fail', (j && j.status) || ''); showToast('⚠️', 'Couldn’t add that right now — continuing to go-live'); reset(); setTimeout(ulDone, 600);
  })
  .catch(() => { spLog('unlimited_fail', 'network'); reset(); ulDone(); });
}
/* ============================================================
   AI EMPLOYEES — Maya, Leo, Nora and Sam, offered one at a time after the
   launch sequence (the Nov 2 design on the current palette; same four
   people as /hire and /office). Hiring is simulated until AG_LIVE.
   ============================================================ */
const AGENTS = [
  { key:'seo', name:'Maya', role:'SEO Specialist', price:49, img:'/team/maya.webp',
    total:'$5,000/mo', stack:[['Full-time SEO specialist','U.S. average salary, before benefits','$5,000/mo'],['Part-time freelancer','About 20 hours a week at $25 an hour','$2,000/mo'],['SEO agency','Entry retainer for a small store','$750/mo'],['Doing it yourself','Evenings learning SEO instead of selling','10 hrs/wk']] },
  { key:'designer', name:'Leo', role:'Ad Creative Designer', price:49, img:'/team/leo.webp',
    total:'$4,600/mo', stack:[['Full-time graphic designer','U.S. average salary, before benefits','$4,600/mo'],['Freelance designer','Three ad images a month at $100 each','$300/mo'],['Creative agency','Monthly retainer for ad creative','$1,500/mo'],['Doing it yourself','Canva nights, every single month','6 hrs/wk']] },
  { key:'manager', name:'Nora', role:'Store Manager', price:49, img:'/team/nora.webp',
    total:'$5,200/mo', stack:[['Full-time e-commerce manager','U.S. average salary, before benefits','$5,200/mo'],['Part-time virtual assistant','Checks your orders two hours a day','$1,200/mo'],['Weekly reporting','A bookkeeper or analyst, a few hours a month','$300/mo'],['Doing it yourself','Checking every order each morning','1 hr/day']] },
  { key:'support', name:'Sam', role:'Customer Support Rep', price:49, img:'/team/sam.webp',
    total:'$3,200/mo', stack:[['Full-time support rep','U.S. average wage, before benefits','$3,200/mo'],['Outsourced support desk','Shared agent, business hours only','$900/mo'],['Part-time virtual assistant','Answers emails two hours a day','$1,000/mo'],['Doing it yourself','Replying nights and weekends','1 hr/day']] },
];
const AG_LIVE = true; // one-click hire through /api/hire on the card saved by the $20
const AG = { i:0, timers:[], prepped:false, loop:null, hired:{}, done:false };
function agProduct(){ return chosen || PRODUCTS[0] || FALLBACK_PRODUCTS[0]; }
function agBrand(){ const p = agProduct(); return (typeof dsStatus !== 'undefined' && dsStatus && dsStatus.store_name) || (dsBuild && dsBuild.store_name) || BX.realName || BX.brand || bxBrand(p.name); }
/* Leaving the offers = finalize the store, then hand off to DropStart (about a second). Until now nothing on screen changed while that ran, so buyers tapped
   again and again (Nov 23: 4 taps in 3 s, each running finalize once more; one logged finalize_fail). Now: the first tap wins, the buttons say what is
   happening, and the offer screens ignore further taps. If nothing has happened after 12 s everything is given back so the buyer can try again. */
let agLeaving = false;
function agLeavingUi(on){
  try{
    ['s-agents','s-agent'].forEach(function(id){ const sec = document.getElementById(id); if(sec) sec.style.pointerEvents = on ? 'none' : ''; });
    document.querySelectorAll('#s-agents .oto-decline, #agSkip').forEach(function(el){
      if(on){ if(el.dataset.t0 === undefined) el.dataset.t0 = el.textContent; el.textContent = 'Opening your Shopify account… ⏳'; el.style.opacity = '.8'; }
      else { if(el.dataset.t0 !== undefined){ el.textContent = el.dataset.t0; delete el.dataset.t0; } el.style.opacity = ''; }
    });
  }catch(e){}
}
function agLeave(e){ if(e && e.preventDefault) e.preventDefault();
  if(agLeaving) return false;   // already on its way
  agLeaving = true; agStopLoop(); try{ spLog('agent_leave', Object.keys(AG.hired).join(',') || 'none'); }catch(e2){}
  if(upsellPreviewMode){ agLeaving = false; go('s-done'); return false; }
  agLeavingUi(true);
  setTimeout(function(){ if(agLeaving){ agLeaving = false; agLeavingUi(false); } }, 12000);
  dsFinalize({}); return false; }
/* after the ads decision and the hand-off the team is offered once; then the done screen */

/* ---- confirm-your-card: the in-person fallback when the one-click hire is declined ---- */
const AG_DEMO = new URLSearchParams(location.search).get('demo') || ''; // design review: 'declined' (confirm succeeds) or 'hardfail' (card refused again)
let AGP = { a:null, j:null, stripe:null, elements:null, pe:null, mode:'saved', busy:false };
function agConfirmOpen(a, j){
  AGP = { a, j, stripe:null, elements:null, pe:null, mode:'saved', busy:false };
  const price = '$' + Math.round((j.amount || a.price * 100) / 100);
  const card = j.card || {};
  document.getElementById('agPayLead').innerHTML = 'Your bank asked for a quick confirmation before the <b>' + price + '</b> for <b>' + a.name + '</b> goes through. Nothing has been charged yet.';
  document.getElementById('agPayBrand').textContent = card.brand === 'link' ? 'Link' : (card.brand || 'card').replace(/_/g, ' ');
  document.getElementById('agPayLast4').textContent = card.last4 || '····';
  document.getElementById('agPayCard').style.display = 'flex';
  document.getElementById('agPayElement').style.display = 'none'; document.getElementById('agPayElement').innerHTML = '';
  document.getElementById('agPayErr').style.display = 'none';
  document.getElementById('agPayOther').style.display = 'block';
  const b = document.getElementById('agPayBtn'); b.disabled = false; b.textContent = 'Confirm ' + price + ' — hire ' + a.name;
  document.getElementById('agPayModal').style.display = 'flex';
  try{ spLog('agent_confirm_open', a.key); }catch(e){}
}
function agConfirmClose(){
  document.getElementById('agPayModal').style.display = 'none';
  if(AGP.pe){ try{ AGP.pe.destroy(); }catch(e){} }
  const hb = document.getElementById('agHire'); if(AGP.a && !AG.hired[AGP.a.key]){ hb.disabled = false; hb.textContent = 'Hire ' + AGP.a.name + ' — $' + AGP.a.price; }
  try{ if(AGP.a) spLog('agent_confirm_close', AGP.a.key); }catch(e){}
  AGP = { a:null, j:null, stripe:null, elements:null, pe:null, mode:'saved', busy:false };
}
function agPayError(msg){ const e = document.getElementById('agPayErr'); e.textContent = msg; e.style.display = 'block'; }
async function agStripe(){
  if(AGP.stripe) return AGP.stripe;
  await dsLoadStripeJs();
  AGP.stripe = window.Stripe(AGP.j.publishable_key);
  return AGP.stripe;
}
/* another card: Stripe's Payment Element on the same PaymentIntent (the new card is saved for the next hire) */
async function agConfirmOther(e){
  if(e) e.preventDefault();
  const a = AGP.a, j = AGP.j; if(!a) return false;
  try{ spLog('agent_confirm_other', a.key); }catch(e2){}
  AGP.mode = 'new';
  document.getElementById('agPayCard').style.display = 'none';
  document.getElementById('agPayOther').style.display = 'none';
  const slot = document.getElementById('agPayElement'); slot.style.display = 'block';
  const b = document.getElementById('agPayBtn'); b.textContent = 'Pay $' + Math.round((j.amount || a.price * 100) / 100) + ' — hire ' + a.name;
  if(j.demo){ slot.innerHTML = '<div class="agpay-demo">Stripe’s card form appears here on the live site: card number, expiry, CVC, Apple Pay / Google Pay.</div>'; return false; }
  try{
    const stripe = await agStripe();
    AGP.elements = stripe.elements({ clientSecret: j.client_secret, appearance: { theme: 'stripe', variables: { colorPrimary: '#F59E0B', borderRadius: '10px' } } });
    AGP.pe = AGP.elements.create('payment', { layout: 'tabs' });
    AGP.pe.mount('#agPayElement');
  }catch(err){ agPayError('The card form could not load. Please try again in a moment.'); }
  return false;
}
async function agConfirmPay(){
  const a = AGP.a, j = AGP.j; if(!a || AGP.busy) return;
  AGP.busy = true;
  const b = document.getElementById('agPayBtn'); b.disabled = true; b.textContent = 'Confirming… ⏳';
  document.getElementById('agPayErr').style.display = 'none';
  const price = Math.round((j.amount || a.price * 100) / 100);
  const done = () => { agConfirmClose(); agHiredNow(a); try{ spLog('agent_confirm_ok', a.key); }catch(e){} };
  const fail = (msg) => { AGP.busy = false; b.disabled = false; b.textContent = (AGP.mode === 'new' ? 'Pay $' : 'Confirm $') + price + ' — hire ' + a.name; agPayError(msg); try{ spLog('agent_confirm_fail', a.key + ':' + String(msg).slice(0, 60)); }catch(e){} };
  if(j.demo){ // design review: no Stripe behind it
    setTimeout(() => { if(j.demo === 'hardfail' && AGP.mode === 'saved'){ fail('Your bank declined the card ending ' + ((j.card && j.card.last4) || '4242') + '. You can try another card below.'); agConfirmOther(); } else done(); }, 1400);
    return;
  }
  try{
    const stripe = await agStripe();
    let r;
    if(AGP.mode === 'new' && AGP.elements){ r = await stripe.confirmPayment({ elements: AGP.elements, redirect: 'if_required' }); }
    else { r = await stripe.confirmCardPayment(j.client_secret, { payment_method: j.pm }); }
    if(r && r.error){
      const msg = r.error.message || 'The card was declined.';
      if(AGP.mode === 'saved'){ fail(msg + ' You can use a different card below.'); agConfirmOther(); } else fail(msg);
      return;
    }
    const intent = r && r.paymentIntent;
    if(!intent || intent.status !== 'succeeded'){ fail('The payment did not complete. Please try again.'); return; }
    /* paid: the server verifies with Stripe, records the tax and starts the employee */
    const v = await fetch('/api/hire', { method:'POST', headers:{ 'Content-Type':'application/json' }, credentials:'same-origin',
      body: JSON.stringify({ cs: dsPaidCs || '', confirm_pi: intent.id }) }).then(x => x.json()).catch(() => null);
    if(!(v && v.ok)){ try{ spLog('agent_confirm_fail', a.key + ':verify:' + ((v && v.error) || 'network')); }catch(e){} } // the money went through; the next visit recovers the record
    window.dsFire && window.dsFire('Purchase', { value: a.price, currency:'USD', txid: intent.id }, 'hire_' + a.key + '_' + ((dsBuild && dsBuild.project_id) || ''));
    done();
  }catch(err){ fail('Something went wrong confirming the card. Please try again.'); }
}

function agGate(){ if(AG_READY && !AG.done){ AG.done = true; go('s-agents'); } else go('s-done'); }
function agNext(){ if(AG.i < AGENTS.length - 1) agShow(AG.i + 1, true); else agLeave(); }
function agStart(){ AG.i = 0; try{ initAudio(); playWhoosh(); }catch(e){} go('s-agent'); }
function agEnterTeam(){
  const team = document.getElementById('agTeam');
  if(!team.querySelector('.ag-av')){
    AGENTS.forEach(a=>{ const d = document.createElement('div'); d.className = 'ag-av'; d.innerHTML = '<img src="' + a.img + '" alt="' + a.name + '"><i></i>'; team.appendChild(d); });
  }
  document.getElementById('agTeamBrand').textContent = agBrand();
  AG.done = true; // offered once; after the team, dsFinalize settles the store and agGate lands on s-done
  try{ spLog('agent_team'); }catch(e){}
}
function agPrepare(){ if(AG.prepped) return; AG.prepped = true; document.getElementById('agUrl').textContent = '🔒 ' + slugOf(agBrand()) + '.myshopify.com'; }
function agStopLoop(){ AG.timers.forEach(clearTimeout); AG.timers = []; AG.loop = null; }
function agShow(i, swap){
  const a = AGENTS[i]; if(!a) return;
  AG.i = i;
  const card = document.getElementById('agCard');
  if(swap){ card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
  document.getElementById('agLiveImg').src = a.img;
  document.getElementById('agChipImg').src = a.img;
  document.getElementById('agName').textContent = a.name;
  document.getElementById('agRole').textContent = a.role;
  document.getElementById('agLiveTx').innerHTML = '<b>' + a.name + '</b> is getting to work…';
  document.getElementById('agStackRole').textContent = a.role;
  document.getElementById('agStackList').innerHTML = a.stack.map(r=>'<li><i class="who">👤</i><span class="d"><b>' + r[0] + '</b><small>' + r[1] + '</small></span><span class="v">' + r[2] + '</span></li>').join('');
  document.getElementById('agStackTotal').textContent = a.total;
  document.getElementById('agStackPrice').textContent = '$' + a.price + ' once';
  const hb = document.getElementById('agHire'); hb.disabled = !!AG.hired[a.key]; hb.textContent = AG.hired[a.key] ? a.name + ' is hired ✓' : 'Hire ' + a.name + ' — $' + a.price;
  document.getElementById('agNotePrice').textContent = '$' + a.price;
  document.getElementById('agSkip').textContent = AG.hired[a.key] ? (i < AGENTS.length - 1 ? 'Next →' : 'Take me to my store →') : (i < AGENTS.length - 1 ? 'No thanks, show me the next one →' : 'No thanks, activate my Shopify account →');
  document.getElementById('agDots').innerHTML = 'Employee ' + (i + 1) + ' of ' + AGENTS.length + ' ' + AGENTS.map((_, j)=>'<i class="' + (j === i ? 'on' : '') + '"></i>').join('');
  try{ spLog('agent_view', a.key); }catch(e){}
  agStopLoop();
  AG.timers.push(setTimeout(()=>agLoop(a), swap ? 500 : 700));
}
function agSkip(e){ if(e) e.preventDefault(); try{ spLog('agent_skip', AGENTS[AG.i].key); }catch(e2){} if(AG.i < AGENTS.length - 1) agShow(AG.i + 1, true); else agLeave(); return false; }
function agHiredNow(a){
  AG.hired[a.key] = true;
  try{ playTada(); confettiBurst(window.innerWidth / 2, window.innerHeight * .35, 100); }catch(e){}
  showToast('🤝', a.name + ' is on your team!');
  const hb = document.getElementById('agHire'); hb.disabled = true; hb.textContent = a.name + ' is hired ✓';
  AG.timers.push(setTimeout(agNext, 1700));
}
function agHire(btn){
  const a = AGENTS[AG.i]; if(AG.hired[a.key]) return agNext();
  try{ spLog('agent_hire_click', a.key); }catch(e){}
  if(upsellPreviewMode && AG_DEMO){ agConfirmOpen(a, { demo: AG_DEMO, amount: a.price * 100, card: { brand: 'visa', last4: '4242' } }); return; }
  if(upsellPreviewMode || !AG_LIVE){ showToast('👀', 'Preview — ' + a.name + ' would be hired here for $' + a.price + ' one-time.'); agHiredNow(a); return; }
  btn.disabled = true; btn.textContent = 'Hiring… ⏳';
  const reset = () => { btn.disabled = false; btn.textContent = 'Hire ' + a.name + ' — $' + a.price; };
  fetch('/api/hire', { method:'POST', headers:{ 'Content-Type':'application/json' }, credentials:'same-origin',
    body: JSON.stringify({ roles:[a.key], cs: dsPaidCs || '', attempt: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }) })
  .then(r => r.json())
  .then(j => {
    if(j && j.status === 'confirm' && j.client_secret){ reset(); agConfirmOpen(a, j); return; }
    if(j && j.ok){
      spLog(j.already ? 'agent_hired_already' : 'agent_hired', a.key);
      window.dsFire && window.dsFire('Purchase', { value: a.price, currency:'USD', txid: j.pi || ('hire_' + a.key) }, 'hire_' + a.key + '_' + ((dsBuild && dsBuild.project_id) || ''));
      agHiredNow(a); return;
    }
    spLog('agent_hire_fail', a.key + ':' + ((j && j.error) || '') + ':' + String((j && j.detail) || '').slice(0, 80)); showToast('⚠️', 'Couldn’t add ' + a.name + ' right now — continuing'); reset(); agNext();
  })
  .catch(() => { spLog('agent_hire_fail', a.key + ':network'); reset(); agNext(); });
}
/* ---- scenes: one real-looking screen per task, built around the buyer's product ---- */
const AG_H = s => String(s == null ? '' : s).replace(/[&<>"]/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
function agCtx(){
  const p = agProduct(), brand = agBrand();
  const kw = (typeof bxKeyword === 'function' ? bxKeyword(p.name) : p.name).toLowerCase();
  return { brand, prod: p.name, img: p.image || '', price: '$' + Number(p.price || 0).toFixed(2), slug: slugOf(brand), kw,
           init: (brand || 'S').trim().charAt(0).toUpperCase(), desc: p.desc || ('The ' + kw + ' everyone is talking about.') };
}
const AG_SCENES = {
  seo: [
    { dev:'mon', say:['opens Google and searches for your product…','types what your customers search for','writes your listing so it ranks','made your store the <b>#1 result</b>'], beats:[500, 2100, 3300], html: c=>`
      <div class="agmg"><div class="agmg-top"><span class="agmg-logo">G<b>o</b><b>o</b><b>g</b><b>l</b><b>e</b></span><div class="agmg-box"><span data-type="${AG_H(c.kw)}" data-b="1" class="ag-caret"></span><i>🔍</i></div></div>
      <div class="agmg-tabs"><span class="on">All</span><span>Shopping</span><span>Images</span><span>News</span></div>
      <div class="agmg-res mine" data-b="2"><div class="agmg-u">${AG_H(c.slug)}.myshopify.com</div><div class="agmg-t">${AG_H(c.brand)} · ${AG_H(c.prod)} — Official Store</div><div class="agmg-d">${AG_H(c.desc)} Free shipping. 30-day returns.</div><span class="ag-stamp agmg-rank" data-b="3">#1 result</span></div>
      <div class="agmg-res ghost" data-b="2"><div class="agmg-u">bigmarketplace.com</div><div class="agmg-t">${AG_H(c.kw)} — 2,000+ results</div><div class="agmg-d">Thousands of sellers. Slow shipping. Mixed reviews.</div></div>
      <div class="agmg-res ghost" data-b="2"><div class="agmg-u">discount-outlet.net</div><div class="agmg-t">Cheap ${AG_H(c.kw)} deals</div><div class="agmg-d">Compare prices from 48 stores…</div></div></div>` },
    { dev:'mon', say:['checks how your store is doing on Google','pulls your impressions and clicks','watches your traffic climb','switched on your <b>rich result</b>'], beats:[400, 1300, 3800], html: c=>`
      <div class="agms"><div class="agms-h"><b>Search performance · ${AG_H(c.brand)}</b><small>Last 28 days</small></div>
      <div class="agms-tiles" data-b="1"><div class="agms-tile"><small>Impressions</small><b data-count="12480">0</b></div><div class="agms-tile"><small>Clicks</small><b data-count="1240">0</b></div><div class="agms-tile g"><small>Avg. position</small><b>1.3</b></div></div>
      <div class="agms-chart" data-b="2"><svg viewBox="0 0 600 150" preserveAspectRatio="none"><defs><linearGradient id="msg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22C55E" stop-opacity=".45"/><stop offset="1" stop-color="#22C55E" stop-opacity="0"/></linearGradient></defs><path class="fill" d="M0 140 L0 128 C60 126 90 120 150 112 C210 104 240 96 300 80 C360 64 390 50 450 36 C510 22 560 14 600 8 L600 150 L0 150 Z"/><path d="M0 128 C60 126 90 120 150 112 C210 104 240 96 300 80 C360 64 390 50 450 36 C510 22 560 14 600 8"/></svg><span class="ag-stamp" style="right:14px;top:12px" data-b="3">Rich result live</span></div></div>` } ],
  support: [
    { dev:'ph', say:['is watching your inbox at 2:14 am','sees a customer asking where her order is','finds the tracking number','replies in your store’s voice','made her happy','solved it in <b>41 seconds</b>'], beats:[500, 1500, 2500, 5200, 5900], html: c=>`
      <div class="agmc"><div class="agmc-h"><span class="ag-mkav">${c.init}</span><div><b>${AG_H(c.brand)}</b><small>Online · replies in under a minute</small></div></div>
      <div class="agmc-body"><span class="agmc-time">Today 2:14 am</span>
      <div class="agmc-m them" data-b="1">Hi! Where's my order? 😅 It's been 3 days</div>
      <div class="agmc-m agme ag-typing" data-b="2"><i></i><i></i><i></i></div>
      <div class="agmc-m agme" data-b="3"><span data-type="Hey Jess! Good news — it shipped yesterday and lands Thursday 🚚 Tracking: 1Z 884 220" class="ag-caret"></span></div>
      <div class="agmc-m them" data-b="4">Omg thank you!! 🙏</div>
      <span class="ag-stamp" data-b="5">Solved in 41 s</span></div></div>` },
    { dev:'mon', say:['opens your inbox','sends Jess her tracking','answers a sizing question','approves a return and sends the label','answers a safety question','updates an address before it ships','cleared your inbox · <b>0 waiting</b>'], beats:[400, 1100, 1800, 2500, 3200, 4000], html: c=>`
      <div class="agmi"><div class="agmi-h"><b>Inbox · ${AG_H(c.brand)}</b><span data-b="6" style="background:#DCFCE7;color:#166534">0 waiting</span></div>
      ${[['J','Jess M.','Where is my order? 😅','Replied · tracking sent'],['A','Aaron K.','Does it come in a bigger size?','Replied · sizes listed'],['P','Priya S.','I want to return mine','Return approved · label sent'],['M','Marcus T.','Is this safe for kids?','Replied · yes, with details'],['L','Lena R.','Can I change my address?','Updated before shipping']].map((r,i)=>`<div class="agmi-row" data-b="${i+1}"><span class="ag-mkav">${r[0]}</span><div class="tx"><b>${r[1]}</b><small>${r[2]}</small></div><span class="agmi-st ok">✓ ${r[3]}</span></div>`).join('')}</div>` } ],
  designer: [
    { dev:'mon', say:['designs your first ad','writes the hook','drops in your product photo','adds the Shop Now link','your ad is ready to run · <b>sized for every placement</b>'], beats:[500, 2700, 3600, 4400], html: c=>`
      <div class="agmf"><div class="agmf-nav"><b>f</b><span class="agmf-s">Search Facebook</span></div>
      <div class="agmf-post"><div class="agmf-head"><span class="ag-mkav">${c.init}</span><div><b>${AG_H(c.brand)}</b><small>Sponsored · 🌐</small></div></div>
      <div class="agmf-cap" data-b="1"><span data-type="Everyone keeps asking where I got my ${AG_H(c.kw)} 👀 Here. Today only: 45% off." class="ag-caret"></span></div>
      <div class="agmf-img" data-b="2">${c.img ? '<img src="' + AG_H(c.img) + '" alt="">' : ''}<span class="agmf-tag">45% OFF TODAY</span></div>
      <div class="agmf-link" data-b="3"><div><small>${AG_H(c.slug)}.myshopify.com</small><b>${AG_H(c.prod)}</b><span>${c.price} · Free shipping</span></div><button>Shop Now</button></div>
      <div class="agmf-re" data-b="4"><span>👍❤️😮 <b data-count="2143">0</b></span><span><b data-count="86">0</b> comments · <b data-count="312">0</b> shares</span></div></div></div>` },
    { dev:'mon', say:['checks how your 3 ad images did today','reads the numbers','makes more like the winner','retires the two that didn’t land','built your next batch on the <b>winner</b>'], beats:[400, 1400, 2400, 3300], html: c=>`
      <div class="agma"><div class="agma-h"><b>Ads · ${AG_H(c.prod)}</b><small>Today</small></div>
      <div class="agma-row head"><span>Ad</span><span>Views</span><span>Clicks</span><span>Sales</span><span>Status</span></div>
      <div class="agma-row" data-b="1"><b>Ad 1 · Unboxing</b><span>4,210</span><span>88</span><span>2</span><span class="agma-st off" data-b="3">Retired</span></div>
      <div class="agma-row win" data-b="1"><b>Ad 2 · "Everyone asks…"</b><span>6,880</span><span>412</span><span>19</span><span class="agma-st go" data-b="2">Winner</span></div>
      <div class="agma-row" data-b="1"><b>Ad 3 · Before/after</b><span>3,090</span><span>61</span><span>1</span><span class="agma-st off" data-b="3">Retired</span></div>
      <div class="agma-bar" data-b="4"><i></i></div><small style="display:block;margin-top:6px;font-size:11px;color:#6B7280" data-b="4">Next batch built on the winner · <b style="color:#15803D">3 new variations</b></small></div>` } ],
  manager: [
    { dev:'mon', say:['checks this morning’s orders','counts what shipped on time','looks for payment problems','flags the one order that needs you','nothing slipped through · <b>1 thing for you</b>'], beats:[400, 1300, 2200, 3300], html: c=>`
      <div class="agms"><div class="agms-h"><b>Orders · ${AG_H(c.brand)}</b><small>Today</small></div>
      <div class="agms-tiles" data-b="1"><div class="agms-tile"><small>Orders</small><b data-count="14">0</b></div><div class="agms-tile g"><small>Shipped on time</small><b>14</b></div><div class="agms-tile"><small>Needs you</small><b style="color:#B45309">1</b></div></div>
      <div class="agmi" style="padding:0">
      ${[['J','#1042 · Jess M.','Delivered · left a 5★ review','On time'],['A','#1043 · Aaron K.','Shipped · arrives Thursday','On time'],['P','#1044 · Priya S.','Payment retried · went through','Fixed']].map((r,i)=>`<div class="agmi-row" data-b="${i+1}"><span class="ag-mkav">${r[0]}</span><div class="tx"><b>${r[1]}</b><small>${r[2]}</small></div><span class="agmi-st ok">✓ ${r[3]}</span></div>`).join('')}
      <div class="agmi-row" data-b="4" style="border-color:#FDE68A;background:#FFFBEB"><span class="ag-mkav" style="background:#FDE68A;color:#78350F">M</span><div class="tx"><b>#1045 · Marcus T.</b><small>Asked to cancel · flagged for you to decide</small></div><span class="agmi-st" style="background:#FEF3C7;color:#92400E">Needs you</span></div></div></div>` },
    { dev:'ph', say:['writes up the week','keeps it to what matters','sends it Monday morning','your week in <b>one glance</b>'], beats:[500, 2400, 4000], html: c=>`
      <div class="agmp"><div class="agmp-lock"><div class="t">8:00</div><div class="d">Monday, 24 November</div>
        <div class="agmp-note" data-b="1"><span class="ag-mkav">N</span><div><b>Nora · ${AG_H(c.brand)}</b><small>Weekly report: 38 orders, 0 late, 1 refund. 2 things need you.</small></div></div></div>
      <div class="agmp-mail" data-b="2"><h4>Your week at ${AG_H(c.brand)}</h4><p><b>38 orders</b> · every one shipped on time<br><b>1 refund</b> request, inside your policy<br><b>2 things</b> need a decision from you</p>
        <div class="agme-card">${c.img ? '<img src="' + AG_H(c.img) + '" alt="">' : ''}<div><b>${AG_H(c.prod)}</b><small>Your best seller this week</small></div></div>
        <button class="agmp-btn" type="button" data-b="3">Open the 2 things →</button></div>
      <span class="ag-stamp" data-b="3">Report sent · Monday 8:00</span></div>` } ],
};
/* mount a mock app at its natural size, scaled to the screen */
function agMount(screen, html, natW, natH){
  screen.innerHTML = '';
  const fit = document.createElement('div'); fit.className = 'ag-fit ' + (natW === 640 ? 'w640' : 'w320'); fit.innerHTML = html;
  screen.appendChild(fit);
  const size = ()=>{ const s = screen.clientWidth / natW; fit.style.transform = 'scale(' + s + ')'; };
  size(); requestAnimationFrame(size);
  return fit;
}
function agTypeInto(el, text, ms){
  el.textContent = ''; const n = text.length, step = Math.max(14, Math.min(42, ms / Math.max(1, n)));
  let i = 0; const tick = ()=>{ if(!el.isConnected) return; i++; el.textContent = text.slice(0, i); if(i < n) AG.timers.push(setTimeout(tick, step)); else el.classList.remove('ag-caret'); };
  tick();
}
function agPlayScene(a, idx){
  const red = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const at = (ms, fn) => AG.timers.push(setTimeout(fn, red ? Math.round(ms * .4) : ms));
  const scenes = AG_SCENES[a.key]; const sc = scenes[idx % scenes.length]; const c = agCtx();
  const mon = document.getElementById('agDevMon'), ph = document.getElementById('agDevPh'), chip = document.getElementById('agChip'), stage = document.getElementById('agScene');
  const dev = sc.dev === 'ph' ? ph : mon, screen = dev.querySelector('.ag-screen');
  mon.classList.toggle('on', sc.dev === 'mon'); ph.classList.toggle('on', sc.dev === 'ph');
  stage.style.height = (dev.offsetHeight + (sc.dev === 'mon' ? 10 : 0)) + 'px'; // the stage follows the device on screen, so the stand never runs into the stack
  const fit = agMount(screen, sc.html(c), sc.dev === 'ph' ? 320 : 640, sc.dev === 'ph' ? 640 : 400);
  agSay(a, sc.say[0]);
  document.getElementById('agSteps').innerHTML = scenes.map((_, j)=>'<i class="' + (j === idx % scenes.length ? 'on' : '') + '"></i>').join('');
  /* the employee lands on the screen's corner */
  at(80, ()=>{
    const sr = stage.getBoundingClientRect(), r = screen.getBoundingClientRect();
    const x = r.right - sr.left - 34, y = r.top - sr.top - 20;
    const px = parseFloat(chip.dataset.x || x), py = parseFloat(chip.dataset.y || y);
    chip.dataset.x = x; chip.dataset.y = y; chip.style.left = x + 'px'; chip.style.top = y + 'px'; chip.style.opacity = 1;
    if(!red && chip.animate){ const dx = px - x, dy = py - y; chip.animate([{ transform:'translate(' + dx + 'px,' + dy + 'px) scale(.9)' }, { transform:'translate(' + dx * .5 + 'px,' + (Math.min(dy, 0) - 36) + 'px) scale(.6)', offset:.5 }, { transform:'none' }], { duration:560, easing:'cubic-bezier(.4,0,.2,1)' }); }
  });
  const cast = (el)=>{
    chip.classList.remove('cast'); void chip.offsetWidth; chip.classList.add('cast');
    const av = document.getElementById('agLiveAv'); av.classList.remove('cast'); void av.offsetWidth; av.classList.add('cast');
    if(red) return;
    try{ const r = chip.getBoundingClientRect(); confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 6); }catch(e){}
    if(el && el.getBoundingClientRect){ el.classList.remove('ag-flash'); void el.offsetWidth; el.classList.add('ag-flash'); }
  };
  sc.beats.forEach((ms, i)=>at(ms, ()=>{
    const els = fit.querySelectorAll('[data-b="' + (i + 1) + '"]');
    els.forEach(el=>{
      el.classList.add('ag-in');
      el.querySelectorAll('[data-type]').forEach(t=>agTypeInto(t, t.dataset.type, red ? 300 : 1500));
      if(el.dataset.type) agTypeInto(el, el.dataset.type, red ? 300 : 1500);
      el.querySelectorAll('[data-count]').forEach(n=>countUp(n, 0, +n.dataset.count, red ? 300 : 1400, v=>Math.round(v).toLocaleString()));
      if(el.dataset.count) countUp(el, 0, +el.dataset.count, red ? 300 : 1400, v=>Math.round(v).toLocaleString());
      if(el.classList.contains('agmp-btn')) at(700, ()=>el.classList.add('pressed'));
      if(el.classList.contains('ag-typing')) at(900, ()=>el.classList.remove('ag-in'));
    });
    cast(els[0]); agSay(a, sc.say[i + 1]);
    try{ tone(640 + i * 50, .04, 'square', .035); }catch(e){}
  }));
  const last = sc.beats[sc.beats.length - 1] + 2600;
  at(last, ()=>{ if(current === 's-agent' && AG.loop === a) agPlayScene(a, idx + 1); });
}
function agSay(a, text){
  const el = document.getElementById('agLiveTx'); if(!el || !text) return;
  el.classList.add('swap');
  AG.timers.push(setTimeout(()=>{ el.innerHTML = '<b>' + a.name + '</b> ' + text; el.classList.remove('swap'); }, 220));
}
function agLoop(a){ AG.loop = a; agPlayScene(a, 0); }


/* Boot deep-links (run by index.html once this file is loaded): ?upsold=1 (back from the $299 → done), ?paid=1 (back from the $1 →
   upsell), ?paid20=1 (back from the $20), ?pick=1 / ?p= (email links), or ?resume={id} (reminder email). */
function spBootResume(){
  if(!dsResumeAfterUpsell() && !dsResumeAfterUpsell199() && !dsResumeAfterUpsell49() && !dsResumeAfterPayment20() && !dsResumeAfterPayment() && !dsSellFromEmail() && !dsPickFromEmail()) dsResumeFromEmail();
}
