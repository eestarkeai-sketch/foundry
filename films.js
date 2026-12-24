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
// a film: press once, it plays with sound in the same place
document.querySelectorAll('button.film').forEach(function(b){b.addEventListener('click',function(){
  var d=document.createElement('div');d.className=b.className+' on';
  var v=document.createElement('video');v.controls=true;v.playsInline=true;v.autoplay=true;v.poster=b.dataset.poster;v.setAttribute('aria-label',b.dataset.name);
  v.src='films/'+b.dataset.film+(small?'-720':'-1080')+'.mp4';d.appendChild(v);big(d,v);b.replaceWith(d);v.focus();var p=v.play();if(p)p.catch(function(){});
})});
// the eight people behind the dots
var dlg=document.querySelector('dialog.one');
if(dlg){var dv=dlg.querySelector('video'),dp=dlg.querySelector('p'),da=dlg.querySelector('a.btn');
  document.querySelectorAll('.people button').forEach(function(b){b.addEventListener('click',function(){
    dv.src='films/'+b.dataset.clip+'.mp4';dp.textContent=b.dataset.say;da.href=b.dataset.to+'.html';da.textContent='See the '+b.dataset.to.charAt(0).toUpperCase()+b.dataset.to.slice(1)+' program';
    dlg.showModal();if(!still){var p=dv.play();if(p)p.catch(function(){})}else dv.controls=true})});
  big(dlg.querySelector('.pic'),dv);
  function shut(){dlg.close()}
  dlg.querySelector('.shut').addEventListener('click',shut);
  dlg.addEventListener('click',function(e){if(e.target===dlg)shut()});
  dlg.addEventListener('close',function(){dv.pause()});
}
})();
