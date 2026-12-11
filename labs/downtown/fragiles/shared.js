// Frágiles, three labs. What they share: the film's own words, exactly as on the approved page, in English and
// Spanish; the site's signature and doors; the language switch. No picture of any kind: the film has not been shot.
import {DOORS,ORDER} from '../entrance/doors.js';
import {write} from '../home/manifesto.js';
import {ROUTES} from '../routes.js';

export const T={
 kicker:['Feature film in development','Largometraje en desarrollo'],
 title:['Fragile','Frágiles'],
 logline:['One summer night in Usera, Madrid, Léonie and Javi find themselves looking after a little girl.','Una noche de verano en Usera, Madrid, Léonie y Javi se encuentran al cuidado de una niña.'],
 author:['Written and directed by Mar del Corral','Escrita y dirigida por Mar del Corral'],
 encounter:['The encounter','El encuentro'],
 people:[
  [['Léonie','Léonie'],['An undocumented Ivorian woman.','Una mujer marfileña sin papeles.']],
  [['Javi','Javi'],['A fishmonger who dreams of becoming an actor.','Un pescadero que sueña con ser actor.']],
  [['A little girl','Una niña'],['In their care for the night.','A su cuidado durante la noche.']],
 ],
 meeting:['Over the course of a single night, an unexpected intimacy emerges between three people whose lives might otherwise never have crossed.','A lo largo de una sola noche, surge una intimidad inesperada entre tres personas cuyas vidas quizá nunca se habrían cruzado.'],
 note:['Director’s note','Nota de dirección'],
 care:['Care','Cuidar'],
 careText:[
  ['I am interested in care as both an intimate gesture and a political act. In who is expected to care for others, who can afford to be cared for, and how these responsibilities are shaped by class, gender and circumstance.','Me interesan los cuidados como gesto íntimo y acto político. De quién se espera que cuide de los demás, quién puede permitirse recibir cuidados y cómo estas responsabilidades están determinadas por la clase, el género y las circunstancias.'],
  ['With Fragile, I want to observe the ways in which people become necessary to one another, even briefly, without overlooking the inequalities that exist between them. I am drawn to the contradictions of these relationships, where tenderness can coexist with prejudice, generosity with selfishness, and vulnerability with violence.','Con Frágiles quiero observar cómo las personas se vuelven necesarias unas para otras, aunque sea brevemente, sin obviar las desigualdades que existen entre ellas. Me atraen las contradicciones de estas relaciones, donde la ternura puede coexistir con el prejuicio, la generosidad con el egoísmo y la vulnerabilidad con la violencia.'],
 ],
 camera:['The camera','La cámara'],
 cameraText:[
  ['My background as an actor informs the way I approach these characters. I want to work from physicality, instinct and the accumulation of small gestures, allowing emotional meaning to emerge from behaviour rather than exposition.','Mi formación como actriz influye en mi manera de acercarme a estos personajes. Quiero trabajar desde la fisicidad, el instinto y la acumulación de pequeños gestos, dejando que el significado emocional surja del comportamiento y no de la exposición.'],
  ['The film is conceived through a close, observational camera, attentive to bodies, domestic spaces and the particular rhythm of a summer night in Madrid.','La película se concibe desde una cámara cercana y observacional, atenta a los cuerpos, los espacios domésticos y el ritmo particular de una noche de verano en Madrid.'],
  ['I want Fragile to inhabit the complexity of its characters without judging them, finding intimacy in the ordinary and allowing the political dimension of their lives to emerge through the everyday.','Quiero que Frágiles habite la complejidad de sus personajes sin juzgarlos, encontrando intimidad en lo ordinario y dejando que la dimensión política de sus vidas emerja a través de lo cotidiano.'],
 ],
 facts:['Feature film · Spain · Fiction','Largometraje · España · Ficción'],
 dev:['In development','En desarrollo'],
 producer:['In development with producer Maite Miqueo.','En desarrollo junto a la productora Maite Miqueo.'],
 cima:['Selected for CIMA Impulsa — 7th Edition, 2026–2027.','Seleccionada en CIMA Impulsa — VII edición, 2026–2027.'],
 cimaText:['CIMA Impulsa is a development programme led by CIMA, with the support of Netflix and the Spanish Institute of Cinematography and Audiovisual Arts (ICAA).','CIMA Impulsa es un programa de desarrollo liderado por CIMA, con el apoyo de Netflix y el Instituto de la Cinematografía y de las Artes Audiovisuales (ICAA).'],
 links:[
  [['Official selection — CIMA','Selección oficial — CIMA'],'https://cimaimpulsa.com/cima-impulsa-anuncia-los-proyectos-seleccionados-para-su-vii-edicion'],
  [['Official announcement — Netflix','Anuncio oficial — Netflix'],'https://about.netflix.com/en/news/cima-impulsa-announces-the-projects-selected-for-its-vii-edition'],
 ],
 enquiries:['Project enquiries','Consultas sobre el proyecto'],
 ask:['For development, co-production and industry enquiries.','Para consultas de desarrollo, coproducción e industria.'],
 more:['Further project materials available upon request.','Otros materiales del proyecto disponibles previa solicitud.'],
 contact:['Contact','Contacto'],
};
export const EMAIL='hello@mardelcorral.com';
export const MAILTO='mailto:hello@mardelcorral.com?subject=Fragile%20%E2%80%94%20Feature%20Film%20Enquiry';
// The subject of the enquiry in the visitor's language.
export const mailto=()=>es?'mailto:hello@mardelcorral.com?subject=Fr%C3%A1giles%20%E2%80%94%20Consulta%20sobre%20el%20largometraje':MAILTO;

// The language: English unless the visitor chose Spanish (kept for the visit) or reads in Spanish.
let es=(sessionStorage.getItem('fragiles-lang')||(navigator.language||'').slice(0,2))==='es';
export const lang=()=>es?1:0;
export const t=pair=>pair[es?1:0];
export function setLang(v){es=v;sessionStorage.setItem('fragiles-lang',es?'es':'en');document.documentElement.lang=es?'es':'en';
 document.querySelectorAll('[data-t]').forEach(el=>{const p=el.dataset.t.split('.').reduce((o,k)=>o[k],T);el.textContent=t(p)});
 document.querySelectorAll('.lang b').forEach(b=>b.classList.toggle('on',(b.dataset.l==='es')===es));
 dispatchEvent(new Event('fragiles-lang'))}
// Text for a key, as a span that follows the language.
export const say=(key,tag='span',cls='')=>`<${tag}${cls?` class="${cls}"`:''} data-t="${key}">${t(key.split('.').reduce((o,k)=>o[k],T))}</${tag}>`;

// The signature (home) and the doors, Frágiles current (and named in the page's language: Fragile, Frágiles), and the language switch.
export function chrome(root=document.body){
 const top=document.createElement('header');top.className='chrome';
 top.innerHTML=`<a class="sign" href="${ROUTES.home}" aria-label="Mar del Corral, home"><span class="sig"></span></a>
 <nav aria-label="Site">${ORDER.map(d=>`<a href="${DOORS[d].href}"${d==='fragiles'?' aria-current="page" data-t="title"':''}>${DOORS[d].label}</a>`).join('')}</nav>
 <button class="lang" type="button" aria-label="English / Español"><b data-l="en">EN</b> / <b data-l="es">ES</b></button>`;
 root.append(top);
 top.querySelector('.lang').addEventListener('click',()=>setLang(!es));
 write(top.querySelector('.sig'),{speed:1.1});
 setLang(es);
 return top;
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
export const fonts=()=>Promise.race([Promise.all(['400 20px Syne','800 20px Syne','400 20px "Libre Caslon Text"','italic 400 20px "Libre Caslon Text"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]);
export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
