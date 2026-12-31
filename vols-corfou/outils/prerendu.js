// Écrit le contenu français dans le HTML (textes data-i18n, tableau des vols, FAQ, données structurées),
// pour que les moteurs de recherche et les assistants lisent la page sans exécuter le JavaScript.
// À relancer après toute modification de FLIGHTS ou de T :  node vols-corfou/outils/prerendu.js
const fs=require('fs'),path=require('path');
const file=path.join(__dirname,'..','index.html');
let html=fs.readFileSync(file,'utf8');
const js=html.slice(html.indexOf('const MON='),html.indexOf("const grid=$('#grid')"));
const {T,RELEVE,FLIGHTS,PAYS,fmtSeason,listJ,hours,dm,tableHtml,faqHtml,faqData}=new Function(js+';return {T,RELEVE,FLIGHTS,PAYS,fmtSeason,listJ,hours,dm,tableHtml,faqHtml,faqData};')();
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const [head,script]=[html.slice(0,html.indexOf('const MON=')),html.slice(html.indexOf('const MON='))];
let out=head.replace(/(<(\w+)[^>]*\sdata-i18n="(\w+)"[^>]*>)[^<]*(<\/\2>)/g,(m,open,tag,k,close)=>{
  if(typeof T.fr[k]!=='string')throw new Error('Texte manquant : '+k);
  return open+esc(T.fr[k].replace('{d}',RELEVE.fr))+close;});
const fill=(id,c)=>{const re=new RegExp('(<div[^>]*id="'+id+'"[^>]*>)[\\s\\S]*?(</div></details>)');
  if(!re.test(out))throw new Error('Bloc introuvable : '+id);out=out.replace(re,(m,a,z)=>a+c+z);};
fill('allFlights',tableHtml('fr'));fill('faq',faqHtml('fr'));
out=out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,(m,a,j,z)=>{
  const d=JSON.parse(j);d['@graph']=d['@graph'].filter(x=>x['@type']!=='FAQPage');
  d['@graph'].push({'@type':'FAQPage',inLanguage:'fr',mainEntity:faqData('fr').map(([q,r])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:r}}))});
  return a+'\n'+JSON.stringify(d,null,2)+'\n'+z;});
fs.writeFileSync(file,out+script);
// llms.txt : même contenu, en texte simple
fs.writeFileSync(path.join(__dirname,'..','llms.txt'),`# Vols directs vers Corfou — saison 2027

> Guide des vols directs vers Corfou (Grèce, aéroport CFU) depuis la France, la Belgique, le Luxembourg et la Suisse, publié par Kerkyra Work & Play, agence réceptive basée à Corfou.

Programme relevé le ${RELEVE.fr} sur un comparateur de vols, pas sur les sites des compagnies. À confirmer avant de réserver.

## Liaisons directes été 2027
${FLIGHTS.map(f=>`- ${f.v} (${f.code}), ${PAYS[f.pays].fr} : ${f.comp}. Saison : ${fmtSeason(f,'fr')}. Jours : ${f.per.map(p=>(f.per.length>1?dm(p[0],p[1],'fr')+' → '+dm(p[2],p[3],'fr')+' : ':'')+listJ(p[4],'fr')).join(' ; ')}. Départs vers Corfou : ${f.vols.map(v=>v.c+' '+hours(v.a,'fr')).join(' ; ')}. Vol : ${f.dur}.${f.note?' '+f.note.fr:''}`).join('\n')}

## Qui sommes-nous
Kerkyra Work & Play : hébergement, activités, séminaires et séjours de groupe à Corfou.

## Contact et liens
- E-mail : hello@kerkyra.fr
- Guide des vols : https://vols.kerkyra.fr/
- Site de l'agence : https://www.kerkyra.fr/
- Instagram : https://www.instagram.com/kerkyra_workplay/
`);console.log('Prérendu écrit.');
