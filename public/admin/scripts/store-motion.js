/* Shared stable button lighting and bounded storefront entrance motion. */
(function(){
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const admin=document.body.classList.contains('admin-motion-ready') || !!document.getElementById('sidebar');
  const controls='button,a.btn,a.btn-primary,a.btn-outline,a.shader-btn-primary,a.shader-btn-ghost,a.nav-cta,a.promo-card-cta,a[class*="btn"],[role="button"]';
  const running=new Set();
  function off(){return reduced.matches || document.body.classList.contains('admin-motion-reduced');}
  function decorate(root){
    const nodes=root.matches?.(controls)?[root,...root.querySelectorAll(controls)]:[...root.querySelectorAll(controls)];
    nodes.forEach(button=>{
      button.classList.add('nv-glass-control');
      button.classList.remove('nv-liquid');
      button.removeAttribute('data-liquid-tone');
      button.removeAttribute('data-liquid-pressed');
      button.style.removeProperty('--liquid-x');
      if(button.querySelector(':scope > .nv-button-glass'))return;
      const surface=getComputedStyle(button);
      const rgb=(surface.color.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
      button.classList.toggle('nv-glass-on-colour',rgb.length===3&&rgb.reduce((a,b)=>a+b,0)>600);
      if(surface.position==='static')button.style.position='relative';
      const reflection=document.createElement('span');
      reflection.className='nv-button-glass';reflection.setAttribute('aria-hidden','true');
      button.appendChild(reflection);
    });
  }
  decorate(document);
  new MutationObserver(records=>{
    records.forEach(record=>{
      if(record.target.matches?.(controls))decorate(record.target);
      record.addedNodes.forEach(node=>{if(node.nodeType===1)decorate(node);});
    });
  }).observe(document.body,{childList:true,subtree:true});
  function stop(){running.forEach(a=>a.cancel());running.clear();}
  function play(el,frames,options){if(off())return;const a=el.animate(frames,options);running.add(a);a.finished.catch(()=>{}).finally(()=>running.delete(a));}
  if(!admin){
    let active=null;
    // Which top-level blocks of a page hold a fixed or sticky bar. Measured
    // once per block (on its first visit) and remembered.
    const pinned=new WeakMap();
    function hasFixed(root){
      if(pinned.has(root))return pinned.get(root);
      let found=/^(fixed|sticky)$/.test(getComputedStyle(root).position);
      const walk=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT);let n=0;
      while(!found&&walk.nextNode()){if(++n>4000){found=true;break;}if(/^(fixed|sticky)$/.test(getComputedStyle(walk.currentNode).position))found=true;}
      pinned.set(root,found);return found;
    }
    function enter(){
      const page=document.querySelector('.page.active,[id^="page-"].active');
      if(!page || page===active)return;
      const prev=active;active=page;stop();
      play(page,[{opacity:.4,clipPath:'inset(0 0 12px 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:430,easing:'cubic-bezier(.22,1,.36,1)'});
      // App-style push: the new page grows in from the side of the tab it
      // came from. Only on-screen blocks move, and never one that holds a
      // fixed bar (a moving parent would carry that bar with it).
      if(prev){
        const order=['home','shop','advisor','vita-points','wishlist','cart','checkout','account'];
        const rank=el=>{const i=order.indexOf((el.id||'').replace('page-',''));return i<0?order.length:i;};
        const dir=rank(page)>=rank(prev)?1:-1;let n=0;
        // A block that holds a pinned bar is opened up one level instead.
        const blocks=[];
        for(const top of page.children){if(!hasFixed(top))blocks.push(top);else for(const inner of top.children)if(!hasFixed(inner))blocks.push(inner);}
        for(const block of blocks){
          if(n>=6)break;
          const r=block.getBoundingClientRect();
          if(!r.height||r.top>innerHeight||r.bottom<0)continue;
          // Grows out of the side it came from. Scaling down never sticks out past
          // the screen edge, so phones never get a sideways scroll or zoom-out.
          play(block,[{opacity:.25,transform:'translate3d(0,10px,0) scale(.965)',transformOrigin:dir>0?'100% 0':'0 0'},{opacity:1,transform:'none',transformOrigin:dir>0?'100% 0':'0 0'}],{duration:520,delay:n*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});n++;
        }
      }
      page.querySelectorAll('h1,.section-title').forEach((el,i)=>{if(i<4)play(el,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,delay:i*70,easing:'cubic-bezier(.22,1,.36,1)'});});
    }
    new MutationObserver(enter).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
    enter();
    // Scroll reveal: a soft rise and fade, staggered across siblings, so
    // sections settle in rather than snapping. Anything already on screen
    // when it is first observed is left alone, so nothing flashes on load.
    const seen=new WeakSet();
    const REVEAL='.section-hdr,.trust-grid>*,.shader-content,.products-grid>.product-card,.cat-grid-new>*,.cat-grid-marketing>*,.cert-grid>*,.refer-card,.ab-card,.value-card,.access-card,.blog-card,.faq-topic,.faq-detail,.c-info-item,.ck-reco-card,.footer-col,.footer-bottom';
    const ease='cubic-bezier(.16,1,.3,1)';
    const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting || target.closest('.page:not(.active)'))return;
      observer.unobserve(target);
      if(seen.has(target))return;seen.add(target);
      if(target.__nutrivixaBorn && performance.now()-target.__nutrivixaBorn<120)return;
      const parent=target.parentElement;
      const index=parent?Array.prototype.indexOf.call(parent.children,target)%4:0;
      // Cards swing up from a slight backward lean, so sections arrive with depth.
      play(target,[{opacity:0,transform:'perspective(1100px) translate3d(0,26px,0) rotateX(9deg) scale(.985)'},{opacity:1,transform:'none'}],{duration:780,delay:index*65,easing:ease,fill:'backwards'});
      // Its icon lands a beat later with a small spring.
      const icon=target.querySelector(':scope :is(.value-ico,.tt-ico,.access-card-ico,.ab-card-ico,.cert-ico,.c-ico)');
      if(icon)play(icon,[{scale:'.6',rotate:'-12deg',opacity:0},{scale:'1.08',rotate:'4deg',opacity:1,offset:.6},{scale:'1',rotate:'0deg',opacity:1}],{duration:620,delay:index*65+260,easing:'cubic-bezier(.2,1.25,.35,1)',fill:'backwards'});
    }),{threshold:.08,rootMargin:'0px 0px -6% 0px'});
    function watch(root){
      const nodes=root.matches?.(REVEAL)?[root]:[];
      if(root.querySelectorAll)nodes.push(...root.querySelectorAll(REVEAL));
      nodes.forEach(el=>{if(seen.has(el))return;el.__nutrivixaBorn=performance.now();observer.observe(el);});
    }
    watch(document);
    new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)watch(n);}))).observe(document.body,{childList:true,subtree:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  }
  reduced.addEventListener('change',()=>{if(off())stop();});
})();

