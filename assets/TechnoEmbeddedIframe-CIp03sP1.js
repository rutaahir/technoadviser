import{r as s,o as u,a4 as b}from"./index-ClHphYVA.js";const v=`
  .techno-embed-reveal {
    opacity: 0;
    transform: translate3d(0, 32px, 0) scale(0.985);
    transition: opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), transform 700ms cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform, opacity;
  }
  .techno-embed-reveal.is-visible {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
  .techno-embed-tilt {
    transform-style: preserve-3d;
    transition: transform 180ms ease-out, box-shadow 180ms ease-out;
  }
`,g=["(() => {","  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;","  const revealSelectors = 'section, h1, h2, h3, h4, h5, h6, p, img, .elementor-widget';","  const observeTargets = () => Array.from(document.querySelectorAll(revealSelectors));","","  const reveal = (el) => {","    el.classList.add('techno-embed-reveal');","  };","","  observeTargets().forEach(reveal);","","  if (!reduceMotion && 'IntersectionObserver' in window) {","    const observer = new IntersectionObserver((entries) => {","      entries.forEach((entry) => {","        if (entry.isIntersecting) {","          entry.target.classList.add('is-visible');","          observer.unobserve(entry.target);","        }","      });","    }, { threshold: 0.15 });","","    observeTargets().forEach((el) => observer.observe(el));","  } else {","    observeTargets().forEach((el) => el.classList.add('is-visible'));","  }","",`  const cards = Array.from(document.querySelectorAll('article, .card, .elementor-column, .elementor-widget-container, [class*="card"], [class*="Card"]'));`,"  cards.forEach((card) => {","    if (!(card instanceof HTMLElement)) return;","    card.classList.add('techno-embed-tilt');","    let raf = 0;","    const onMove = (event) => {","      const rect = card.getBoundingClientRect();","      const px = (event.clientX - rect.left) / rect.width - 0.5;","      const py = (event.clientY - rect.top) / rect.height - 0.5;","      cancelAnimationFrame(raf);","      raf = requestAnimationFrame(() => {","        card.style.transform = 'perspective(900px) rotateY(' + (px * 10) + 'deg) rotateX(' + (-py * 10) + 'deg) translateY(-2px)';","      });","    };","    const onLeave = () => {","      cancelAnimationFrame(raf);","      card.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0px)';","    };","    card.addEventListener('mousemove', onMove);","    card.addEventListener('mouseleave', onLeave);","  });","})();"].join(`
`);function w(r){if(!r.head.querySelector('style[data-techno-embed="animations"]')){const o=r.createElement("style");o.setAttribute("data-techno-embed","animations"),o.textContent=v,r.head.appendChild(o)}if(!r.head.querySelector('script[data-techno-embed="animations"]')){const o=r.createElement("script");o.setAttribute("data-techno-embed","animations"),o.textContent=g,r.head.appendChild(o)}}const E=`
      header,
      footer,
      #masthead,
      #colophon,
      .elementor-location-header,
      .elementor-location-footer,
      .site-header,
      .site-footer,
      .chaty-widget,
      #chaty-widget,
      [class*="chaty"],
      [id*="chaty"],
      .whatsapp_float,
      .get-quote,
      .enquiry,
      .inquiry,
      .wpcf7,
      .wpforms-container,
      #preloader,
      #loader,
      .preloader,
      .loader,
      .pace,
      .pace-progress,
      .pace-activity,
      .ajax-loader,
      .elementor-loader,
      .elementor-loading,
      .eael-loader,
      .eael-loading,
      .loading-overlay,
      .swiper-lazy-preloader,
      .wpcf7-spinner,
      form[action*="contact"],
      form[action*="quote"] {
        display: none !important;
      }
      body {
        margin: 0 !important;
        padding: 0 !important;
      }
      .elementor-section-wrap {
        padding-bottom: 0 !important;
      }
    `;function T({src:r,title:o}){const h=s.useRef(null),n=s.useRef(null),t=s.useRef(null),[f,l]=s.useState(!1);s.useEffect(()=>{l(!1),n.current&&(window.clearTimeout(n.current),n.current=null),t.current&&(t.current.disconnect(),t.current=null)},[r]),s.useEffect(()=>{const a=window.setTimeout(()=>l(!0),12e3);return()=>{window.clearTimeout(a),n.current&&(window.clearTimeout(n.current),n.current=null),t.current&&(t.current.disconnect(),t.current=null)}},[r]);const y=s.useCallback(()=>{const a=h.current,e=a==null?void 0:a.contentDocument;if(!a||!e){l(!0);return}if(!e.head.querySelector('style[data-techno-embed="hide-chrome"]')){const i=e.createElement("style");i.setAttribute("data-techno-embed","hide-chrome"),i.innerHTML=E,e.head.insertBefore(i,e.head.firstChild)}w(e);const p=()=>{const i=["#preloader","#loader",".preloader",".loader",".pace",".pace-progress",".pace-activity",".ajax-loader",".elementor-loader",".elementor-loading",".eael-loader",".eael-loading",".loading-overlay",".swiper-lazy-preloader",".wpcf7-spinner"].join(",");e.querySelectorAll(i).forEach(m=>{const c=m;c.style.setProperty("display","none","important"),c.style.setProperty("visibility","hidden","important"),c.style.setProperty("opacity","0","important")})};p(),t.current&&(t.current.disconnect(),t.current=null),t.current=new MutationObserver(()=>p()),t.current.observe(e.documentElement,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style","id"]});const d=()=>{var m,c;if(!a||!(e!=null&&e.documentElement))return;const i=Math.max(((m=e.body)==null?void 0:m.scrollHeight)??0,e.documentElement.scrollHeight??0,((c=e.body)==null?void 0:c.offsetHeight)??0,e.documentElement.offsetHeight??0);a.style.height=`${i}px`};d(),setTimeout(d,300),setTimeout(d,1e3),setTimeout(d,2200),n.current&&(window.clearTimeout(n.current),n.current=null),n.current=window.setTimeout(()=>{p(),l(!0)},1800)},[]);return u.jsxs("div",{className:"relative w-full bg-white",style:{minHeight:"100vh"},children:[u.jsx("iframe",{ref:h,title:o,src:r,onLoad:y,onError:()=>l(!0),scrolling:"no",className:`w-full border-0 bg-white block transition-opacity duration-200 ease-out ${f?"opacity-100":"opacity-0 pointer-events-none"}`,style:{minHeight:"100vh"}}),!f&&u.jsx("div",{className:"absolute inset-0 z-10 bg-white","aria-busy":"true","aria-label":"Loading page",children:u.jsx(b,{inline:!0})})]})}export{T};
