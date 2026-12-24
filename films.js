(function(){
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var small=matchMedia('(max-width: 880px)').matches;
// silent loops run only while they are on the screen
var loops=[].slice.call(document.querySelectorAll('video[data-loop]'));
function start(v){if(!v.src)v.src=v.dataset.loop;var p=v.play();if(p)p.catch(function(){})}
if(!still){
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)start(e.target);else e.target.pause()})},{rootMargin:'120px'});loops.forEach(function(v){io.observe(v)})}
  else loops.forEach(start)
}
// one plain button that fills the screen, where the browser allows it
function big(box,v){
  var can=document.fullscreenEnabled||document.webkitFullscreenEnabled||v.webkitEnterFullscreen;if(!can)return;
  var f=document.createElement('button');f.type='button';f.className='big';f.textContent='Full screen';
  f.addEventListener('click',function(){
    if(document.fullscreenElement){document.exitFullscreen();return}
    if(v.requestFullscreen){var p=v.requestFullscreen();if(p&&p.catch)p.catch(function(){f.textContent='Not possible in this window';setTimeout(function(){f.textContent='Full screen'},2500)})}
    else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
  });
  box.appendChild(f);
}
// the whole film runs by itself without sound while it is on the screen
var save=navigator.connection&&navigator.connection.saveData;
document.querySelectorAll('.self').forEach(function(box){
  var b=box.querySelector('button.film'),q=b.querySelector('video'),hold=box.querySelector('.hold'),src='films/'+q.dataset.self+(small?'-720':'-1080')+'.mp4',seen=false,held=still||save,on=null;
  function go(){if(on)return;if(held||!seen){q.pause();return}if(!q.src)q.src=src;var p=q.play();if(p)p.catch(function(){})}
  function label(){hold.hidden=!!on;hold.lastChild.textContent=held?'Play':'Pause';hold.classList.toggle('off',!!held);hold.setAttribute('aria-label',(held?'Play':'Pause')+' the film without sound')}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){seen=e.isIntersecting});go()},{threshold:.35}).observe(box);else{seen=true;go()}
  hold.addEventListener('click',function(){held=!held;label();go()});
  // press once: from the start, with sound, in the same place. At the end it goes back to the silent film
  b.addEventListener('click',function(){
    q.pause();
    var d=document.createElement('div');d.className=b.className+' on';on=d;label();
    var v=document.createElement('video');v.controls=true;v.playsInline=true;v.autoplay=true;v.poster=b.dataset.poster;v.setAttribute('aria-label',b.dataset.name);
    v.src=src;d.appendChild(v);big(d,v);b.replaceWith(d);v.focus();var p=v.play();if(p)p.catch(function(){});
    v.addEventListener('ended',function(){
      function back(){if(!on)return;on=null;d.replaceWith(b);if(q.src)q.currentTime=0;label();go()}
      if(document.fullscreenElement){document.exitFullscreen().then(back,back)}else back();
    });
  });
  label();
});
// every dot plays the whole film, from the start and with sound
var dlg=document.querySelector('dialog.whole');
if(dlg&&dlg.showModal){var dv=dlg.querySelector('video'),root=document.documentElement;
  document.querySelectorAll('.people button').forEach(function(b){b.addEventListener('click',function(){
    if(!dv.src)dv.src='films/'+dv.dataset.film+(small?'-720':'-1080')+'.mp4';
    loops.forEach(function(v){v.pause()});b.focus();root.style.overflow='hidden';dlg.showModal();
    try{dv.currentTime=0}catch(e){}var p=dv.play();if(p)p.catch(function(){});
  })});
  dlg.querySelector('.shut').addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  dv.addEventListener('ended',function(){function shut(){dlg.close()}if(document.fullscreenElement)document.exitFullscreen().then(shut,shut);else shut()});
  dlg.addEventListener('close',function(){dv.pause();root.style.overflow='';if(!still)loops.forEach(function(v){var r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)start(v)})});
}
})();
