// Lote 01: dez artes individuais, sem chamadas de API e sem numeros de camisa.
// Cada retrato e escudo sao extraidos do proprio acervo Cestinha/ESPN.
// Uso: node scripts/gerar-lote-editorial.js [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ,lerJson } from './lib/util.js';

const siglas=['ATL','BKN','CHA','CHI','CLE','DAL','DET','GS','HOU','IND'];
const base=path.join(RAIZ,'site','assets');
const raiz=path.join(base,'acervo-times');
const cfg=lerJson(path.join(RAIZ,'config','acervo-jogadores.json'));
const manifesto=lerJson(path.join(raiz,'manifesto.json'));
if(!cfg?.times||!manifesto?.times)throw new Error('Manifestos do acervo ausentes');
const escapeXml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const cor=(v,def)=>/^#[a-f0-9]{6}$/i.test(v||'')?v:def;
const raster=(s)=>{
  const m=s.match(/(?:href|xlink:href)="(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)"/);
  if(!m||m[1].length<2500)throw new Error('Imagem embutida indisponivel');
  return m[1];
};
const marcos={
 ATL:'<circle cx="744" cy="627" r="70" fill="none" stroke="#ffcf81" stroke-width="7"/><path d="M674 627h140M744 557v140M694 578l99 99M694 677l99-99" fill="none" stroke="#ffcf81" stroke-width="4"/><path d="M744 698l-33 110h66Z" fill="#ffcf81"/>',
 BKN:'<path d="M55 745h786M115 745V557h80v188M691 745V557h80v188M155 583Q445 786 739 583M130 584l612 160M744 584 130 744" fill="none" stroke="#f7d5a4" stroke-width="7"/>',
 CHA:'<path d="M122 745V535l45-59 45 59v210M640 745V491l40-46 40 46v254M737 745V573h61v172" fill="none" stroke="#f4d6a8" stroke-width="7"/>',
 CHI:'<path d="M113 754V477h110v277M141 477v-93M184 477v-120M215 477v-93M654 754V537h111v217" fill="none" stroke="#f1cfb1" stroke-width="7"/>',
 CLE:'<path d="M131 750V539h42v-84h98v84h39v211M182 455l39-94 39 94M590 750V572h160v178" stroke="#ead7b5" stroke-width="7" fill="none"/>',
 DAL:'<circle cx="719" cy="421" r="78" fill="none" stroke="#e8d6ab" stroke-width="8"/><circle cx="719" cy="421" r="23" fill="none" stroke="#e8d6ab" stroke-width="5"/><path d="M719 499v255M112 754V565h119v189" stroke="#e8d6ab" stroke-width="8" fill="none"/>',
 DET:'<path d="M112 764V513h113v251M261 764V477h127v287M631 764V505h111v259" fill="none" stroke="#f8d8b8" stroke-width="7"/><circle cx="730" cy="448" r="87" fill="none" stroke="#f8ab64" stroke-width="5"/>',
 GS:'<path d="M35 760h830M157 760V471M708 760V471M158 491H708M169 508Q434 775 703 508M240 554V760M333 620v140M438 650v110M541 620v140M635 554v206" stroke="#fcd28a" stroke-width="8" fill="none"/>',
 HOU:'<path d="M137 755V568h96v187M684 755V521h102v234M729 451V334M701 364l28-30 28 30M690 469q39 37 78 0" stroke="#f9d9a6" stroke-width="7" fill="none"/>',
 IND:'<path d="M165 768V526h52V405h71v121h50v242M236 405l18-82 18 82M652 768V546h120v222M712 546l-45-50 45-76 45 76Z" fill="none" stroke="#f6d9a5" stroke-width="7"/>'
};
function arte(team,atleta,portrait,escudo,indice){
 const p=cor(team.cor,'#e47e32'),a=cor(team.cor_alt,'#f2d3ab');
 const angle=[-9,8,-12,10][indice%4];
 const clip='M24 55 109 28 194 49 274 31 362 52 454 28 546 46 644 30 736 49 857 24 879 96 861 196 882 302 862 390 879 476 863 576 882 662 865 764 880 876 856 1070 761 1099 646 1075 536 1102 431 1080 325 1102 216 1072 114 1093 31 1048 44 933 27 846 45 741 24 656 43 550 23 461 43 356 26 260 43 163Z';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1125" role="img" aria-label="Colagem ilustrativa de '+escapeXml(atleta.nome)+' do '+escapeXml(team.nome)+'">'+
 '<defs>'+
 '<clipPath id="papel"><path d="'+clip+'"/></clipPath>'+
 '<clipPath id="fotografia"><path d="M76 211 808 174 849 273 824 901 728 980 89 1003 63 867 84 329Z"/></clipPath>'+
 '<pattern id="pontos" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="2" fill="#07111d" opacity=".44"/></pattern>'+
 '<pattern id="linhas" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M0 31 31 0" stroke="#f7e7cb" stroke-width="2" opacity=".22"/></pattern>'+
 '<linearGradient id="fundo" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#111825" offset="0"/><stop stop-color="'+p+'" offset=".55"/><stop stop-color="'+a+'" offset="1"/></linearGradient>'+
 '<linearGradient id="sombra" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#0d111c" stop-opacity="0" offset="0"/><stop stop-color="#080b13" stop-opacity=".8" offset="1"/></linearGradient>'+
 '<filter id="poster" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".38"/><feComponentTransfer><feFuncR type="discrete" tableValues=".12 .27 .42 .60 .79 .97"/><feFuncG type="discrete" tableValues=".10 .26 .45 .64 .82 .96"/><feFuncB type="discrete" tableValues=".16 .30 .48 .66 .80 .95"/></feComponentTransfer></filter>'+
 '</defs><rect width="900" height="1125" fill="#0b121d"/>'+
 '<path d="'+clip+'" fill="#f4e4cc"/><g clip-path="url(#papel)">'+
 '<rect width="900" height="1125" fill="url(#fundo)"/>'+
 '<path d="M-80 195 887 -80 1000 101 -30 455Z" fill="#111923" opacity=".83"/>'+
 '<path d="M-90 401 948 102 1048 310 -77 671Z" fill="'+a+'" opacity=".34"/>'+
 '<path d="M-66 1016 957 683 1000 947 -60 1181Z" fill="'+p+'" opacity=".56"/>'+
 '<rect width="900" height="1125" fill="url(#linhas)"/>'+
 '<rect x="0" y="614" width="900" height="322" fill="#101722" opacity=".82"/>'+
 '<path d="M-20 803 920 624v205L-20 1024Z" fill="'+p+'" opacity=".43"/>'+
 '<g opacity=".87">'+marcos[team.sigla]+'</g>'+
 '<rect x="0" y="50" width="900" height="300" fill="url(#pontos)" opacity=".60"/>'+
 '<image href="'+portrait+'" x="-142" y="277" width="724" height="890" preserveAspectRatio="xMidYMax meet" filter="url(#poster)" opacity=".34"/>'+
 '<g clip-path="url(#fotografia)"><image href="'+portrait+'" x="74" y="186" width="778" height="963" preserveAspectRatio="xMidYMax meet" filter="url(#poster)"/>'+
 '<rect x="50" y="182" width="815" height="951" fill="url(#sombra)" opacity=".24"/></g>'+
 '<path d="M-80 942 957 796" stroke="#f7e8d0" stroke-width="23" opacity=".32"/>'+
 '<path d="M12 988 910 828" stroke="#101827" stroke-width="18" opacity=".72"/>'+
 '<path d="M-41 177 927 21" stroke="#eee0cc" stroke-width="16" opacity=".64"/>'+
 '<path d="M8 762 936 540" stroke="'+a+'" stroke-width="14" opacity=".57"/>'+
 '<rect y="830" width="900" height="270" fill="url(#pontos)" opacity=".24"/>'+
 '<g transform="translate(657 36) rotate('+angle+' 107 107)"><path d="M-9 9 198 -8 222 204 11 227Z" fill="#f1e2cb"/>'+
 '<rect x="9" y="14" width="191" height="196" rx="12" fill="#101925"/>'+
 '<image href="'+escudo+'" x="24" y="30" width="162" height="167" preserveAspectRatio="xMidYMid meet"/></g>'+
 '<path d="M-9 1045 929 899" stroke="#f2dec4" stroke-width="11" opacity=".57"/>'+
 '</g><path d="'+clip+'" stroke="#f6e8d3" stroke-width="9" fill="none"/></svg>';
}
let criadas=0,existentes=0,manifestChanged=false;
for(let i=0;i<siglas.length;i++){
 const sigla=siglas[i],team=lerJson(path.join(RAIZ,'data','times',sigla+'.json'));
 const escolhido=cfg.times[sigla]?.[0];
 if(!team||!escolhido)throw new Error('Dados ausentes: '+sigla);
 const valido=team.elenco.find(p=>String(p.id)===String(escolhido.id)&&p.nome===escolhido.nome);
 if(!valido)throw new Error('Atleta saiu do elenco: '+sigla+'/'+escolhido.nome);
 const destino=path.join(raiz,sigla,'jogadores',slug(escolhido.nome)+'-'+escolhido.id);
 const arquivo=path.join(destino,'colagem-editorial.svg');
 const relativo='jogadores/'+slug(escolhido.nome)+'-'+escolhido.id+'/colagem-editorial.svg';
 const entry=manifesto.times[sigla]?.jogadores?.find(p=>String(p.id)===String(escolhido.id));
 if(!entry)throw new Error('Manifesto incompleto: '+sigla);
 const portrait=raster(fs.readFileSync(path.join(base,'identidade','jogadores',sigla+'-'+escolhido.id+'.svg'),'utf8'));
 const crest=raster(fs.readFileSync(path.join(base,'identidade','escudos',sigla+'.svg'),'utf8'));
 if(fs.existsSync(arquivo))existentes++;
 else {
  criadas++;
  if(!process.argv.includes('--dry-run')){
   fs.mkdirSync(destino,{recursive:true});
   fs.writeFileSync(arquivo,arte(team,escolhido,portrait,crest,i));
  }
 }
 if(entry.colagem_editorial!==relativo){manifestChanged=true;if(!process.argv.includes('--dry-run'))entry.colagem_editorial=relativo;}
 const leia=path.join(destino,'README.md');
 if(fs.existsSync(leia)&&!fs.readFileSync(leia,'utf8').includes('colagem-editorial.svg')&&!process.argv.includes('--dry-run'))
  fs.appendFileSync(leia,'\n- colagem-editorial.svg: arte ilustrativa com retrato e escudo verificados, sem numero adicionado. Revisao final pendente antes de aprovar como premium.\n');
 console.log('[lote01] '+sigla+' - '+escolhido.nome);
}
if(manifestChanged&&!process.argv.includes('--dry-run'))
 fs.writeFileSync(path.join(raiz,'manifesto.json'),JSON.stringify(manifesto,null,2)+'\n');
console.log('[lote01] criadas='+criadas+' existentes='+existentes);
