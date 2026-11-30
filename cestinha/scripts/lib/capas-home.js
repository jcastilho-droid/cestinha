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
  NY:'NY.webp',
  MIA:'MIA.webp',
  GS:'GS.webp',
  PHX:'PHX.webp',
  DEN:'DEN.webp',
  DAL:'DAL.webp',
  LAL:'LAL.webp',
  TOR:'TOR.webp'
});
// Artes antigas de franquias, usadas somente para compor o fundo de confrontos
// ainda sem imagem dedicada. O escudo oficial e sobreposto independentemente.
const ACERVO_COMPLEMENTAR=Object.freeze({
 SA:'043-colagem-spurs-san-antonio-em-movimento.webp',
 CLE:'017-a-highly-detailed-collage-poster-for-the-cleveland.webp'
});
// O resumo de 29/11 destaca Gui Santos, Wembanyama e Scottie Barnes.
// Nao confundir esses clubes com os primeiros da ordem da lista de jogos.
const TIMES_CAPA_RESUMO=Object.freeze({'rodada-2026-11-29':['GS','SA','TOR']});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const cor=s=>/^#[a-f0-9]{6}$/i.test(s||'')?s:'#df712f';
const logoConfiavel=t=>typeof t?.logo==='string'&&/^https:\/\/a\.espncdn\.com\//.test(t.logo) ? t.logo:'';
const hash=s=>{let v=2166136261;for(const c of String(s)){v^=c.charCodeAt(0);v=Math.imul(v,16777619);}return v>>>0;};
const versao=f=>{try{return '?v='+fs.statSync(f).size;}catch{return '';}};

export function capaEspecifica(arteId,raiz='.') {
  if(!ARTE_ID.test(arteId||''))return '';
  for(const [ext,minimo] of [['webp',30000],['svg',100000]]){
    const arquivo=path.join(PASTA,'capas-editoriais',arteId+'.'+ext);
    if(fs.existsSync(arquivo)&&fs.statSync(arquivo).size>minimo)
      return raiz+'/assets/capas-editoriais/'+arteId+'.'+ext+versao(arquivo);
  }
  return '';
}
export function arteDoTime(sigla,raiz='.') {
  const nome=ARTES_TIMES[String(sigla)||''];
  if(nome){
    const arquivo=path.join(PASTA,'identidade','times-editoriais',nome);
    if(fs.existsSync(arquivo))return raiz+'/assets/identidade/times-editoriais/'+nome+versao(arquivo);
  }
  const outro=ACERVO_COMPLEMENTAR[String(sigla)||''];
  if(!outro)return '';
  const arquivo=path.join(PASTA,'acervo-conversa','artes',outro);
  return fs.existsSync(arquivo) ? raiz+'/assets/acervo-conversa/artes/'+outro+versao(arquivo):'';
}
function escudos(teams,extra=false) {
  if(!teams?.length)return '';
  const logos=teams.filter(t=>logoConfiavel(t)).slice(0,3);
  if(!logos.length)return '';
  return '<span class="capa-logos-oficiais'+(extra?' capa-logos-resumo':'')+'">'+
    logos.map(t=>'<span class="capa-logo-medalhao"><img src="'+esc(logoConfiavel(t))+
      '" loading="lazy" decoding="async" alt="" title="'+
      esc(t.nome||t.nome_curto||t.sigla||'')+'"></span>').join('')+'</span>';
}
function logosDaCapa(id,teams) {
  const siglas=TIMES_CAPA_RESUMO[id];
  if(!siglas)return teams;
  return siglas.map(s=>({sigla:s,nome:s,
    logo:'https://a.espncdn.com/i/teamlogos/nba/500/scoreboard/'+s.toLowerCase()+'.png'}));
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
  const unica=mini ? '' : capaEspecifica(id,raiz);
  const variations=(hash(id||noticia.titulo||indice)%4);
  if(unica){
    const identidadeGrande=['jogo-401910052','jogo-401910051'].includes(id);
    return '<div class="capa-editorial capa-editorial-pronta'+
      (identidadeGrande?' capa-editorial-escudos-ilustrados':'')+
      '" data-capa-id="'+esc(id)+'" data-capa-tipo="original"'+
      ' style="--capa-fundo:url(&quot;'+esc(unica)+'&quot;)">'+
      '<img class="capa-editorial-img" src="'+esc(unica)+'" alt=""'+
      ' loading="'+(indice===0?'eager':'lazy')+'" decoding="async">'+
      (unica.includes('.svg')?'':escudos(logosDaCapa(id,teams),resumo))+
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
