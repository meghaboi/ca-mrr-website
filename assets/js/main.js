(()=>{
  const body=document.body;
  const header=document.querySelector(".site-header");
  const toggle=document.querySelector("[data-nav-toggle]");
  const overlay=document.querySelector("[data-overlay]");
  const overlayClose=document.querySelector("[data-overlay-close]");
  const navLinks=[...document.querySelectorAll("[data-page-link]")];
  const overlayLinks=[...document.querySelectorAll("[data-overlay-link]")];
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const closeMenu=()=>{
    body.classList.remove("nav-open");
    if(toggle)toggle.setAttribute("aria-expanded","false");
  };

  if(toggle&&overlay){
    toggle.addEventListener("click",()=>{
      const open=body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded",String(open));
    });
    overlay.addEventListener("click",(event)=>{
      if(event.target===overlay)closeMenu();
    });
  }

  if(overlayClose)overlayClose.addEventListener("click",closeMenu);
  overlayLinks.forEach((link)=>link.addEventListener("click",closeMenu));
  navLinks.forEach((link)=>link.addEventListener("click",closeMenu));

  document.addEventListener("keydown",(event)=>{
    if(event.key==="Escape"&&body.classList.contains("nav-open")){
      closeMenu();
      if(toggle)toggle.focus();
    }
  });

  const page=body.dataset.page;
  if(page){
    [...navLinks,...overlayLinks].forEach((link)=>{
      if(link.dataset.pageLink===page)link.setAttribute("aria-current","page");
    });
  }

  const revealItems=[...document.querySelectorAll(".reveal")];
  if(revealItems.length){
    if(reduceMotion||!("IntersectionObserver" in window)){
      revealItems.forEach((item)=>item.classList.add("is-visible"));
    }else{
      const revealObserver=new IntersectionObserver((entries,observer)=>{
        entries.forEach((entry)=>{
          if(entry.isIntersecting){
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },{threshold:.08});
      revealItems.forEach((item)=>revealObserver.observe(item));
    }
  }

  let ticking=false;
  const applyScrollState=()=>{
    ticking=false;
    const y=window.scrollY||0;
    if(header)header.classList.toggle("scrolled",y>24);
  };

  const onScroll=()=>{
    if(ticking)return;
    ticking=true;
    window.requestAnimationFrame(applyScrollState);
  };

  window.addEventListener("scroll",onScroll,{passive:true});
  applyScrollState();
})();
