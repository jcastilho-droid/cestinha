// Cestinha: composicoes visuais do carrossel. As artes principais sao
// ilustrações editoriais sem placares/datas/jogadores. Para noticias novas,
// usa escudos oficiais e artes permanentes de cada franquia, nunca fotos
// genericas nem o retrato de um atleta de outra noticia.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './util.js';

const PASTA=path.join(RAIZ,'site','assets');
const ARTE_ID=/^(?:jogo-\d+|rodada-\d{4}-\d{2}-\d{2})$/;
// Arquivos de franquias que foram produzidos individualmente no estilo
// editorial e estao guardados no acervo historico. Artes antigas com
// emblemas sabidamente imprecisos ficam fora da selecao automatica.
export const ARTES_TIMES=Object.freeze({
  NY:'045-colagem-urbana-dos-knicks-em-nova-york.webp',
  MIA:'042-colagem-miami-heat-ao-por-do-sol.webp',
  GS:'048-colagem-warriors-energia-da-baia-de-sao-francisco.webp',
  PHX:'047-colagem-vibrante-phoenix-suns-no-deserto.webp',
  DEN:'051-colagem-epica-dos-denver-nuggets.webp',
  DAL:'041-colagem-gritty-dos-dallas-mavericks.webp',
  LAL:'038-colagem-cinematica-dos-lakers-em-los-angeles.webp',
  TOR:'046-colagem-urbana-dos-raptors-em-toronto.webp',
  OKC:'050-colagem-epica-do-thunder-em-oklahoma-city.webp',
});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const cor=s=>/^#[a-f0-9]{6}$/i.test(s||'')?s:'#df712f';
const logoConfiavel=t=>typeof t?.logo==='string'&&/^https:\/\/a\.espncdn\.com\//.test(t.logo) ? t.logo:'';
const hash=s=>{let v=2166136261;for(const c of String(s)){v^=c.charCodeAt(0);v=Math.imul(v,16777619);}return v>>>0;};
const versao=f=>{try{return '?v='+fs.statSync(f).size;}catch{return '';}};

export function capaEspecifica(arteId,raiz='.') {
  if(!ARTE_ID.test(arteId||''))return '';
  const arquivo=path.join(PASTA,'capas-editoriais',arteId+'.webp');
  return fs.existsSync(arquivo)&&fs.statSync(arquivo).size>30000
    ? raiz+'/assets/capas-editoriais/'+arteId+'.webp'+versao(arquivo) : '';
}
export function arteDoTime(sigla,raiz='.') {
  const nome=ARTES_TIMES[String(sigla)||''];
  if(!nome)return '';
  const arquivo=path.join(PASTA,'acervo-conversa','artes',nome);
  return fs.existsSync(arquivo) ? raiz+'/assets/acervo-conversa/artes/'+nome+versao(arquivo):'';
}
function escudos(teams,extra=false) {
  if(!teams?.length)return '';
  return '<span class="capa-logos-oficiais'+(extra?' capa-logos-resumo':'')+'">'+
    teams.filter(t=>logoConfiavel(t)).slice(0,3).map(t=>
      '<img src="'+esc(logoConfiavel(t))+'" loading="lazy" decoding="async" alt="" title="'+
      esc(t.nome||t.nome_curto||t.sigla||'')+'">').join('')+'</span>';
}
function selecionarTimes(noticia) {
  const resumo=String(noticia.arteId||'').startsWith('rodada-')||
    noticia.tipo==='RESUMO DA RODADA';
  const fonte=resumo ? (noticia.timesResumo||[]) : [noticia.visitante,noticia.casa];
  const saida=[];const vistos=new Set();
  for(const t of fonte){
    if(t?.sigla && !vistos.has(t.sigla)){saida.push(t);vistos.add(t.sigla);}
    if(saida.length>=3)break;
  }
  return {resumo,teams:saida};
}
export function renderizarCapaEditorial(noticia,raiz='.',opcoes={}) {
  const id=noticia.arteId||'';
  const {resumo,teams}=selecionarTimes(noticia);
  const mini=Boolean(opcoes.mini);
  const indice=Number(opcoes.indice)||0;
  const unica=mini?'':capaEspecifica(id,raiz);
  const variations=(hash(id||noticia.titulo||indice)%4);
  if(unica){
    return '<div class="capa-editorial capa-editorial-pronta" data-capa-id="'+esc(id)+
      '" data-capa-tipo="original">'+
      '<img class="capa-editorial-img" src="'+esc(unica)+'" alt=""'+
      ' loading="'+(indice===0?'eager':'lazy')+'" decoding="async">'+
      (!resumo?escudos(teams):'')+
      '</div>';
  }
  // Fallback livre de imagens com atletas e dados datados. Mesmo quando a
  // noticia menciona um jogador novo, somente marcas oficiais de seus times
  // e ilustrações permanentes de franquias sao mostradas.
  const items=teams.map((t,i)=>{
    const arte=arteDoTime(t.sigla,raiz);
    const logo=logoConfiavel(t);
    return '<span class="capa-editorial-time capa-editorial-time-'+(i+1)+
      '" style="--capa-cor:'+cor(t.cor)+'">'+
      '<span class="capa-editorial-papel"></span>'+
      (arte?'<img class="capa-editorial-time-arte" src="'+esc(arte)+
        '" alt="" loading="lazy" decoding="async">':'')+
      (logo?'<img class="capa-editorial-logo-central" src="'+esc(logo)+
        '" alt="" loading="lazy" decoding="async">':'')+
      '</span>';
  }).join('');
  return '<div class="capa-editorial capa-editorial-montagem capa-editorial-var-'+variations+
    (resumo?' capa-editorial-rodada':'')+'" data-capa-id="'+esc(id)+
    '" data-capa-tipo="acervo">'+
    '<span class="capa-editorial-textura"></span>'+
    items+
    '<span class="capa-editorial-risco"></span>'+
    '</div>';
}
