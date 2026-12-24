import{r as T}from"./vendor-lucide-Jc1Y2tBu.js";import{W as M,S as L,y as g,z as R,F as y,c as S,V as E,b as _,M as b}from"./vendor-three-DPiOJh4i.js";const F=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`,W=`
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uMouse;
  uniform float uIntensity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    float d = distance(uv, uMouse);
    float ripple = sin(d * 32.0 - uTime * 4.5) * exp(-d * 5.0);
    vec2 dir = normalize(uv - uMouse + 0.0001);
    vec2 offset = dir * ripple * 0.022 * uIntensity;
    // chromatic split tied to intensity
    float c = 0.004 * uIntensity;
    vec4 r = texture2D(uTex, uv + offset + vec2(c, 0.0));
    vec4 g = texture2D(uTex, uv + offset);
    vec4 b = texture2D(uTex, uv + offset - vec2(c, 0.0));
    gl_FragColor = vec4(r.r, g.g, b.b, g.a);
  }
`,I=t=>{if(!t.complete||t.naturalWidth===0)return null;const r=t.parentElement;if(!r)return null;window.getComputedStyle(r).position==="static"&&(r.style.position="relative");const c=t.clientWidth,l=t.clientHeight;if(!c||!l)return null;const o=document.createElement("canvas");o.width=Math.min(c*(window.devicePixelRatio||1),1600),o.height=Math.min(l*(window.devicePixelRatio||1),1600),Object.assign(o.style,{position:"absolute",inset:"0",width:"100%",height:"100%",pointerEvents:"none",opacity:"0",transition:"opacity 0.25s ease",borderRadius:window.getComputedStyle(t).borderRadius||"0",zIndex:"2"}),r.appendChild(o);const n=new M({canvas:o,alpha:!0,antialias:!1});n.setPixelRatio(1),n.setSize(o.width,o.height,!1);const s=new L,v=new g(-1,1,1,-1,0,1),i=new R(t);i.needsUpdate=!0,i.minFilter=y,i.magFilter=y,i.generateMipmaps=!1;const a=new S({vertexShader:F,fragmentShader:W,transparent:!0,uniforms:{uTex:{value:i},uMouse:{value:new E(.5,.5)},uIntensity:{value:0},uTime:{value:0}}}),f=new _(2,2),x=new b(f,a);s.add(x);const e={img:t,canvas:o,renderer:n,scene:s,camera:v,material:a,geometry:f,texture:i,mouse:new E(.5,.5),intensityTarget:0,intensity:0,raf:0,onMove:()=>{},onEnter:()=>{},onLeave:()=>{},cleanup:()=>{}};let m=performance.now();const w=()=>{if(document.hidden){e.raf=0;return}const d=performance.now(),u=Math.min(.05,(d-m)/1e3);if(m=d,e.intensity+=(e.intensityTarget-e.intensity)*.08,a.uniforms.uMouse.value.copy(e.mouse),a.uniforms.uIntensity.value=e.intensity,a.uniforms.uTime.value+=u,n.render(s,v),e.intensity<.005&&e.intensityTarget===0){o.style.opacity="0",e.raf=0;return}e.raf=requestAnimationFrame(w)},h=()=>{e.raf||document.hidden||(m=performance.now(),e.raf=requestAnimationFrame(w))};return e.onEnter=()=>{o.style.opacity="1",e.intensityTarget=1,h()},e.onLeave=()=>{e.intensityTarget=0,h()},e.onMove=d=>{const u=t.getBoundingClientRect();e.mouse.x=(d.clientX-u.left)/u.width,e.mouse.y=1-(d.clientY-u.top)/u.height},t.addEventListener("mouseenter",e.onEnter),t.addEventListener("mouseleave",e.onLeave),t.addEventListener("mousemove",e.onMove),e.cleanup=()=>{e.raf&&cancelAnimationFrame(e.raf),t.removeEventListener("mouseenter",e.onEnter),t.removeEventListener("mouseleave",e.onLeave),t.removeEventListener("mousemove",e.onMove),f.dispose(),a.dispose(),i.dispose(),n.dispose(),o.remove()},e},C=(t="img[data-distort]")=>{T.useEffect(()=>{if(typeof window>"u"||window.matchMedia("(prefers-reduced-motion: reduce)").matches||window.innerWidth<768)return;const r=[],p=n=>{if(n.__distortWired)return;n.__distortWired=!0;let s=!1;const v=()=>{if(s)return;s=!0;const i=I(n);i?r.push(i):n.__distortWired=!1};n.addEventListener("mouseenter",v,{once:!0})},c=()=>{document.querySelectorAll(t).forEach(p)},l=window.setTimeout(c,80),o=()=>c();return window.addEventListener("resize",o),()=>{window.clearTimeout(l),window.removeEventListener("resize",o),r.forEach(n=>n.cleanup()),document.querySelectorAll(t).forEach(n=>{delete n.__distortWired})}},[t])};export{C as u};
