/* Roda no <head>, antes de pintar a página: marca que há JavaScript,
   aplica o tema salvo e decide se a abertura com a logo vai aparecer. */
(function(){
  var d = document.documentElement;
  d.classList.add('js');
  try{ if(localStorage.getItem('caverna-skin') === 'light') d.dataset.skin = 'light'; }catch(e){}
  try{
    var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rota = (location.hash || '').slice(1);
    var viu = sessionStorage.getItem('ct-intro');
    if(!reduz && !viu && (rota === '' || rota === 'inicio')) d.classList.add('intro');
  }catch(e){}
})();
