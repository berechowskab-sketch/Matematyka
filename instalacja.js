/* Instalacja na telefonie i komputerze, praca offline. Plik wspólny dla wszystkich stron aplikacji. */
(function(){
"use strict";
var NAME="Matura",KEY="matura:installed",URL0="https://berechowskab-sketch.github.io/Matematyka/";
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
  window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});
}
// Przycisk instalacji jest tylko na stronie startowej.
// Gdy przeglądarka pozwala, otwiera okno instalacji; gdy nie, pokazuje instrukcję dla tej przeglądarki.
// W oknie zainstalowanej aplikacji przycisku nie ma. W karcie przeglądarki po instalacji zmienia się w „✓ Zainstalowano”.
var b=document.getElementById("inst"),help=document.getElementById("instHelp");if(!b||!help)return;
var ev=null;
function known(){try{return localStorage.getItem(KEY)==="1";}catch(e){return false;}}
function remember(v){try{if(v)localStorage.setItem(KEY,"1");else localStorage.removeItem(KEY);}catch(e){}}
var MODES=["standalone","fullscreen","window-controls-overlay"];
function mq(m){try{return window.matchMedia("(display-mode: "+m+")");}catch(e){return null;}}
function inApp(){return navigator.standalone===true||MODES.some(function(m){var q=mq(m);return !!(q&&q.matches);});}
function done(){return known()&&!ev;}
function paint(){
  if(inApp()){remember(true);b.hidden=true;help.hidden=true;return;}
  b.hidden=false;b.classList.toggle("done",done());b.textContent=done()?"✓ Zainstalowano":"Zainstaluj aplikację";
}
var ua=navigator.userAgent,android=/Android/.test(ua),webview=/; wv\)/.test(ua),otherBrowser=/SamsungBrowser|Firefox|OPR\/|EdgA\//.test(ua);
function howTo(){
  var ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  if(location.protocol!=="https:")return "Instalacja działa tylko ze strony "+URL0+" — otwórz ten adres w przeglądarce.";
  if(ios)return "iPhone i iPad: otwórz tę stronę w Safari, dotknij przycisku „Udostępnij” (kwadrat ze strzałką w górę), a potem wybierz „Do ekranu początkowego”.";
  if(/SamsungBrowser/.test(ua))return "Przeglądarka Samsung: dotknij menu (trzy kreski w dolnym rogu ekranu), wybierz „Dodaj stronę do”, a potem „Ekran startowy”. Jeśli obok adresu strony widać strzałkę w dół, możesz też dotknąć jej.";
  if(android)return "Otwórz menu przeglądarki (trzy kropki w rogu ekranu) i wybierz „Dodaj do ekranu głównego” albo „Zainstaluj aplikację”.";
  return "Kliknij ikonę instalacji po prawej stronie paska adresu albo otwórz menu przeglądarki i wybierz pozycję „Zainstaluj”. Działa to w Chrome i Edge.";
}
function show(t){help.textContent=t;help.hidden=false;}
// Link otwarty z poczty lub komunikatora trafia do okienka wbudowanego w tamtą aplikację, a tam Android nie pozwala instalować.
// Przenosimy więc ucznia do Chrome; znacznik ?zchrome=1 mówi, że już tam jesteśmy (żeby nie krążyć w kółko).
var came=/[?&]zchrome=1/.test(location.search);
if(came){try{history.replaceState(null,"",location.pathname+location.hash);}catch(e){}}
function toChrome(){
  var path=location.host+location.pathname+"?zchrome=1",a=document.createElement("a");
  a.href="intent://"+path+"#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url="+encodeURIComponent("https://"+path)+";end";
  a.id="toChrome";a.hidden=true;document.body.appendChild(a);a.click();a.remove();
}
var MANUAL="Dotknij trzech kropek w górnym rogu ekranu i wybierz „Otwórz w Chrome” (albo „Otwórz w przeglądarce”). Tam dotknij „Zainstaluj aplikację”.";
if(came&&!inApp())setTimeout(function(){
  if(ev)show("Jeszcze jeden krok: dotknij „Zainstaluj aplikację”.");
  else if(!done())show("Jesteś w przeglądarce. Otwórz jej menu (trzy kropki w rogu ekranu) i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.");
},2500);
// przeglądarka proponuje instalację tylko wtedy, gdy aplikacji nie ma na urządzeniu — dawna informacja jest wtedy nieaktualna
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();ev=e;remember(false);paint();});
window.addEventListener("appinstalled",function(){ev=null;remember(true);help.hidden=true;paint();});
window.addEventListener("pageshow",paint);
MODES.forEach(function(m){var q=mq(m);if(q&&q.addEventListener)q.addEventListener("change",paint);});
// Chrome na Androidzie potrafi powiedzieć wprost, że aplikacja jest już zainstalowana
if(navigator.getInstalledRelatedApps){try{navigator.getInstalledRelatedApps().then(function(a){if(a&&a.length&&!ev){remember(true);paint();}}).catch(function(){});}catch(e){}}
b.onclick=function(){
  if(!help.hidden&&!ev){help.hidden=true;return;}
  help.hidden=true;
  if(done()){show("Aplikacja jest już zainstalowana na tym urządzeniu — otwieraj ją ikoną „"+NAME+"” z ekranu telefonu lub z listy aplikacji. Jeśli ikony nie ma: "+howTo());return;}
  if(!ev&&android&&location.protocol==="https:"&&webview){show("Ta strona jest otwarta wewnątrz innej aplikacji (np. poczty), a stąd nie da się instalować. "+MANUAL);return;}
  if(!ev&&android&&location.protocol==="https:"&&!otherBrowser&&!came){show("Otwieram stronę w przeglądarce Chrome — tam dotknij jeszcze raz „Zainstaluj aplikację”. Jeśli nic się nie otworzyło: "+MANUAL);toChrome();return;}
  if(!ev){show("Ta przeglądarka nie otwiera teraz okna instalacji, ale aplikację można dodać ręcznie. "+howTo()+" Jeśli aplikacja jest już zainstalowana, jej ikona „"+NAME+"” jest wśród aplikacji.");return;}
  var e=ev;ev=null;
  try{e.prompt();if(e.userChoice&&e.userChoice.then)e.userChoice.then(function(c){if(c&&c.outcome==="accepted"){remember(true);paint();}else show("Instalacja anulowana. Możesz też dodać aplikację ręcznie. "+howTo());}).catch(function(){});}
  catch(x){show(howTo());}
};
paint();
})();
