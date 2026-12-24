import{j as e}from"./index-DHHnfa6R.js";import{P as c}from"./PageHero-BAlJ5FW4.js";import{C as p}from"./CTABanner-qK0wgyrE.js";import{u as d}from"./usePageStage-DYZmQolt.js";import{T as g}from"./TiltCard-DkfuYpFP.js";import{C as m}from"./CountUp-030uxXgo.js";import"./vendor-lucide-Jc1Y2tBu.js";import"./vendor-motion-RqX0eYj6.js";import"./vendor-gsap-DCfgwQpx.js";import"./vendor-three-DPiOJh4i.js";import"./SplitHeading-D1JWD2ty.js";import"./index-C03LSoLi.js";import"./Reveal-CNj_eWWQ.js";const x=["/client/clients/asmas.png","/client/clients/avdhesh.png","/client/clients/bengani.png","/client/clients/bhoi.png","/client/clients/brave-lion.png","/client/clients/chitramaan.png","/client/clients/cosmic-line.png","/client/clients/exoskel.png","/client/clients/funcaar.png","/client/clients/ht-international.png","/client/clients/impression.png","/client/clients/jb-broker.png","/client/clients/jalram.png","/client/clients/kala-creation.png","/client/clients/kuk-fud.png","/client/clients/mahadev.png","/client/clients/max.png","/client/clients/nanda.png","/client/clients/okhai-pharma.png","/client/clients/shiksha.png","/client/clients/sun-consultant.png","/client/clients/viya-electric.png"],n=["rgba(249, 115, 22, 0.10)","rgba(59, 130, 246, 0.10)","rgba(34, 197, 94, 0.10)","rgba(168, 85, 247, 0.10)","rgba(20, 184, 166, 0.10)","rgba(234, 179, 8, 0.10)"],s=["rgba(249, 115, 22","rgba(59, 130, 246","rgba(34, 197, 94","rgba(168, 85, 247","rgba(20, 184, 166","rgba(234, 179, 8"];function u({logo:t,index:a}){const i=s[a%s.length],r=n[a%n.length],l=`${a*.18%2}s`,o=`${2.8+a%4*.4}s`;return e.jsxs(g,{className:"logo-card-wrapper",max:8,lift:10,style:{animationDelay:l,animationDuration:o},children:[e.jsx("span",{className:"glow-ring",style:{"--glow-color":`${i}, 0.45)`},"aria-hidden":!0}),e.jsxs("div",{className:"logo-card-inner",style:{background:`linear-gradient(145deg, ${r.replace("0.10","0.22")}, rgba(255,255,255,1))`},children:[e.jsx("span",{className:"shine-sweep","aria-hidden":!0}),e.jsx("span",{className:"radial-orb",style:{background:`radial-gradient(circle at 70% 20%, ${i}, 0.35), transparent 60%)`},"aria-hidden":!0}),e.jsx("img",{src:t,alt:"Client logo",className:"logo-img",loading:"lazy"})]})]})}const S=()=>(d("clients"),e.jsxs(e.Fragment,{children:[e.jsx("style",{children:`
        @keyframes floatCard {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-10px); }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50%       { opacity: 0.75; transform: scale(1.08); }
        }
        @keyframes shineSweep {
          0%   { left: -120%; }
          100% { left: 160%;  }
        }
        .logo-card-wrapper {
          position: relative;
          animation: floatCard 3s ease-in-out infinite;
          transition: transform 0.15s ease;
          cursor: pointer;
        }
        .glow-ring {
          position: absolute;
          inset: -6px;
          border-radius: 20px;
          border: 2px solid var(--glow-color, rgba(249,115,22,0.4));
          animation: glowPulse 2.4s ease-in-out infinite;
          pointer-events: none;
          z-index: 0;
        }
        .logo-card-inner {
          position: relative;
          border-radius: 16px;
          border: 1px solid rgba(0,0,0,0.08);
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(0,0,0,0.07);
          transition: box-shadow 0.3s ease;
          z-index: 1;
        }
        .logo-card-wrapper:hover .logo-card-inner {
          box-shadow: 0 24px 64px rgba(249,115,22,0.22);
        }
        .shine-sweep {
          position: absolute;
          top: 0;
          left: -120%;
          width: 60%;
          height: 100%;
          background: linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.55) 50%, transparent 80%);
          animation: shineSweep 3s ease-in-out infinite;
          pointer-events: none;
          z-index: 2;
        }
        .radial-orb {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          opacity: 0.6;
        }
        .logo-img {
          position: relative;
          z-index: 3;
          max-height: 160px;
          width: auto;
          max-width: 90%;
          object-fit: contain;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          filter: drop-shadow(0 2px 8px rgba(0,0,0,0.10));
        }
        .logo-card-wrapper:hover .logo-img {
          transform: scale(1.12);
        }
        @media (max-width: 640px) {
          .logo-card-inner { height: 110px; }
          .logo-img        { max-height: 64px; }
        }
      `}),e.jsx(c,{title:"Our Clients",subtitle:"Our valuable clients from multiple industries.",breadcrumb:[{label:"About US",to:"/about-us"},{label:"Our Clients"}]}),e.jsx("section",{className:"bg-white py-16","data-cinema":!0,"data-parallax-auto":!0,children:e.jsxs("div",{className:"container-pro max-w-6xl",children:[e.jsxs("div",{className:"text-center mb-12",children:[e.jsxs("h2",{className:"font-display font-bold text-3xl sm:text-4xl text-heading",children:["Our Valuable ",e.jsx("span",{className:"text-primary",children:"Clients"})]}),e.jsx("p",{className:"mt-3 text-muted-text text-sm sm:text-base max-w-xl mx-auto",children:"Trusted by businesses across industries — from startups to established enterprises."}),e.jsx("div",{className:"mt-4 mx-auto w-16 h-1 rounded-full bg-primary"})]}),e.jsx("div",{className:"grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-6",children:x.map((t,a)=>e.jsx(u,{logo:t,index:a},t))}),e.jsx("div",{className:"mt-12 flex flex-wrap justify-center gap-8 sm:gap-16 text-center",children:[{value:600,label:"Projects Delivered"},{value:10,label:"Years Experience"},{value:15,label:"Industries Served"}].map(t=>e.jsxs("div",{children:[e.jsx("p",{className:"font-display font-bold text-3xl sm:text-4xl text-primary",children:e.jsx(m,{end:t.value,suffix:"+"})}),e.jsx("p",{className:"text-sm text-muted-text mt-1",children:t.label})]},t.label))})]})}),e.jsx(p,{})]}));export{S as default};
