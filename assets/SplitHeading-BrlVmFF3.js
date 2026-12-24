import{c as g,a5 as u,r as a,o as h}from"./index-CUbA3HG9.js";import{g as e,S as l}from"./index-cL6rjpA7.js";/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=g("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);e.registerPlugin(u);const w=({as:n="h2",className:i,children:c})=>{const s=a.useRef(null);return a.useEffect(()=>{const r=s.current;if(!r||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const o=new l(r,{types:"words, chars"}),t=o.chars??[];if(!t.length)return;e.set(t,{opacity:0,y:28,rotateX:70,transformPerspective:1200,transformOrigin:"50% 100%"});const p=e.to(t,{opacity:1,y:0,rotateX:0,duration:.85,stagger:.024,ease:"power3.out",scrollTrigger:{trigger:r,start:"top 82%",once:!0}});return()=>{p.kill(),o.revert()}},[]),h.jsx(n,{ref:s,className:i,children:c})};export{d as C,w as S};
