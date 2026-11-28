(() => {
 'use strict';
 const connection=navigator.connection;
 const light=matchMedia('(max-width:900px), (pointer:coarse), (prefers-reduced-motion:reduce)').matches||connection?.saveData||/(^|-)2g$/.test(connection?.effectiveType||'')||(navigator.deviceMemory&&navigator.deviceMemory<4);
 if(light)document.documentElement.classList.add('light-effects');
 const load=src=>new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.appendChild(script);
 });
 // The galaxy is parser-discovered and deferred in HTML; no idle delay or dynamic hop.
 if(matchMedia('(pointer:coarse)').matches){
  load('assets/js/cosmic-tilt.js?v=20261128-2').catch(()=>{window.heifTilt={x:0,y:0,active:false,automatic:true};});
 }
 if(light||!document.getElementById('hero-3d-model'))return;
 let started=false;
 const models=async()=>{
  if(started)return;started=true;
  try{
   await load('assets/vendor/three.min.js');
   await Promise.all([load('assets/vendor/GLTFLoader.js'),load('assets/vendor/gsap.min.js')]);
   await load('assets/vendor/ScrollTrigger.min.js');
   await Promise.all([load('assets/js/hero-3d.js?v=20261111-12'),load('assets/js/ae-3d.js?v=20261111-12')]);
   await load('assets/js/hero1-3d.js');
  }catch{/* Optional 3D models never block the page or the galaxy. */}
 };
 const schedule=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if('requestIdleCallback' in window)requestIdleCallback(models,{timeout:2000});else setTimeout(models,250);
 }));
 if(document.documentElement.classList.contains('cosmic-intro-open'))window.addEventListener('heif:entered',schedule,{once:true});else schedule();
})();
