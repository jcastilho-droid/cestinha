// Cestinha: composicoes visuais do carrossel. As artes principais sao
// ilustrações editoriais sem placares/datas/jogadores. Para noticias novas,
// usa escudos oficiais e artes permanentes de cada franquia, nunca fotos
// genericas nem o retrato de um atleta de outra noticia.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './util.js';
import { arteEditorialVerificada, ARTES_APROVADAS, normalizarNome } from './acervo.js';

const PASTA=path.join(RAIZ,'site','assets');
const REVISOES_PATH=path.join(PASTA,'acervo-times','manifesto.json');
// As novas artes nao estao aprovadas so por existirem no GitHub.
// Apenas revisoes manuais registradas pelo owner no workflow autorizam uso.
const REVISOES=fs.existsSync(REVISOES_PATH)
  ? JSON.parse(fs.readFileSync(REVISOES_PATH,'utf8')) : {times:{}};
function arteNovaAprovada(elenco,jogador){
  if(!elenco?.sigla||!jogador?.nome)return null;
  const entry=REVISOES.times?.[elenco.sigla]?.jogadores?.find(
    e=>String(e.id)===String(jogador.id)&&
      normalizarNome(e.nome)===normalizarNome(jogador.nome));
  if(!entry || entry.revisao!=='aprovada')return null;
  const slug=normalizarNome(jogador.nome).replace(/\s+/g,'-');
  const expected='jogadores/'+slug+'-'+jogador.id+'/colagem-editorial.svg';
  if(entry.colagem_editorial!==expected)return null;
  if(!elenco.elenco?.some(p=>String(p.id)===String(jogador.id) &&
      normalizarNome(p.nome)===normalizarNome(jogador.nome)))return null;
  const arquivo=path.join(PASTA,'acervo-times',elenco.sigla,expected);
  if(!fs.existsSync(arquivo)||fs.statSync(arquivo).size<100000)return null;
  return {chave:elenco.sigla+'-'+jogador.id,arquivo,
    url:'/assets/acervo-times/'+elenco.sigla+'/'+expected,tipo:'svg'};
}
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
  TOR:'TOR.webp',
  BOS:'BOS.webp',
  LAC:'LAC.webp'
});
// Artes antigas de franquias, usadas somente para compor o fundo de confrontos
// ainda sem imagem dedicada. O escudo oficial e sobreposto independentemente.
const ACERVO_COMPLEMENTAR=Object.freeze({
 SA:'043-colagem-spurs-san-antonio-em-movimento.webp',
 CLE:'017-a-highly-detailed-collage-poster-for-the-cleveland.webp'
});
// O resumo de 29/11 destaca Gui Santos, Wembanyama e Scottie Barnes.
// Nao confundir esses clubes com os primeiros da ordem da lista de jogos.
export const TIMES_CAPA_RESUMO=Object.freeze({'rodada-2026-11-29':['GS','SA','TOR']});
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
// Alternancia deterministica: ao longo da home (e nos mini-cards), as
// preferencias sao TIMES / JOGADORES / TIMES / JOGADORES. Se nao existir
// jogador validado, cai para TIMES sem mostrar um atleta de outra noticia.
export function estiloPreferido(indice=0,mini=false) {
  return (Math.abs(Number(indice)||0)+(mini?0:0))%2===0 ? 'times' : 'jogadores';
}
function jogadorAprovado(noticia,teams,timesPorId){
  const citados=Array.isArray(noticia.jogadores)?noticia.jogadores:[];
  if(!citados.length && !noticia.titulo)return null;
  const emTexto=new Set(citados.map(normalizarNome));
  const manchete=normalizarNome(noticia.titulo);
  const achados=[];
  for(const t of teams){
    const elenco=timesPorId?.get(String(t.id))||
      [...(timesPorId?.values()||[])].find(r=>r.sigla===t.sigla);
    if(!elenco?.elenco)continue;
    for(const j of elenco.elenco) {
      if(!ARTES_APROVADAS[elenco.sigla+'-'+j.id] && !arteNovaAprovada(elenco,j))continue;
      const nome=normalizarNome(j.nome);
      const ultimo=nome.split(' ').at(-1)||'';
      const aparece=emTexto.has(nome) ||
        (ultimo.length>5 && manchete.includes(ultimo)) ||
        manchete.includes(nome);
      if(!aparece)continue;
      const validada=arteEditorialVerificada(elenco,j) || arteNovaAprovada(elenco,j);
      if(validada)achados.push({time:t,jogador:j,arte:validada,
        peso:manchete.includes(nome)?5:
          (ultimo.length>5&&manchete.includes(ultimo))?4:1});
    }
  }
  achados.sort((a,b)=>b.peso-a.peso);
  return achados[0]||null;
}
export function diagnosticarArteEditorial(noticia,opcoes={}){
  const id=noticia.arteId||'';
  const {resumo,teams}=selecionarTimes(noticia);
  const mini=Boolean(opcoes.mini);
  const indice=Number(opcoes.indice)||0;
  const preferido=resumo?'times':estiloPreferido(indice,mini);
  const atleta=preferido==='jogadores' ?
    jogadorAprovado(noticia,teams,opcoes.timesPorId) : null;
  const especifica=mini?'':capaEspecifica(id,opcoes.raiz||'.');
  const artesTimes=teams.filter(t=>Boolean(arteDoTime(t.sigla,opcoes.raiz||'.')));
  const faltamTimes=teams.filter(t=>!arteDoTime(t.sigla,opcoes.raiz||'.')).map(t=>t.sigla);
  return {
    id,preferido,aplicado:atleta?'jogadores':'times',atleta,teams,
    resumo,especifica,composicaoCompleta:artesTimes.length===teams.length&&teams.length>0,
    faltamTimes,precisaJogador:preferido==='jogadores'&&!atleta,
    mini
  };
}
export function renderizarCapaEditorial(noticia,raiz='.',opcoes={}) {
  const d=diagnosticarArteEditorial(noticia,{...opcoes,raiz});
  const id=d.id, teams=d.teams,mini=d.mini;
  const variation=(hash(id||noticia.titulo||0)%4);
  const baseAttrs=' data-capa-id="'+esc(id)+'" data-estilo-preferido="'+d.preferido+
    '" data-estilo-aplicado="'+d.aplicado+'"';
  if(d.atleta){
    const outro=teams.find(t=>t.sigla!==d.atleta.time.sigla)||teams[0];
    const retrato=d.atleta.arte.url
      ? raiz+d.atleta.arte.url+versao(d.atleta.arte.arquivo)
      : raiz+'/assets/identidade/atletas-editoriais/'+d.atleta.arte.chave+'.webp'+
        versao(d.atleta.arte.arquivo);
    const ilustracao=outro?arteDoTime(outro.sigla,raiz):'';
    const logoOutro=outro?logoConfiavel(outro):'';
    return '<div class="capa-editorial capa-editorial-jogadores"'+baseAttrs+
      ' data-capa-tipo="jogadores">'+
      '<span class="capa-jogador-pintura"><img src="'+esc(retrato)+
      '" alt="" loading="lazy" decoding="async"></span>'+
      '<span class="capa-jogador-oponente" style="--capa-cor:'+cor(outro?.cor)+'">'+
      (ilustracao?'<img class="capa-oponente-fundo" src="'+esc(ilustracao)+'" alt="" loading="lazy">':'')+
      (logoOutro?'<img class="capa-oponente-escudo" src="'+esc(logoOutro)+'" alt="" loading="lazy">':'')+
      '</span><span class="capa-jogador-rasgo"></span>'+
      '</div>';
  }
  // Um confronto com duas colagens de equipe prontas deve MOSTRAR as duas,
  // mesmo se houver uma capa antiga apenas com um dos logos. Mini-cards
  // usam sempre a mesma biblioteca do carrossel, sem desaparecer o segundo time.
  const ilustracoesPrimeiro=mini || (!d.resumo && d.composicaoCompleta && teams.length===2);
  if(d.especifica&&!ilustracoesPrimeiro){
    const identidadeGrande=['jogo-401910052','jogo-401910051'].includes(id);
    return '<div class="capa-editorial capa-editorial-pronta'+
      (identidadeGrande?' capa-editorial-escudos-ilustrados':'')+
      '"'+baseAttrs+' data-capa-tipo="original"'+
      ' style="--capa-fundo:url(&quot;'+esc(d.especifica)+'&quot;)">'+
      '<img class="capa-editorial-img" src="'+esc(d.especifica)+'" alt=""'+
      ' loading="'+(Number(opcoes.indice)===0?'eager':'lazy')+'" decoding="async">'+
      (d.especifica.includes('.svg')?'':escudos(logosDaCapa(id,teams),d.resumo))+
      '</div>';
  }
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
  return '<div class="capa-editorial capa-editorial-montagem capa-editorial-var-'+variation+
    (d.resumo?' capa-editorial-rodada':'')+'"'+baseAttrs+' data-capa-tipo="acervo">'+
    '<span class="capa-editorial-textura"></span>'+items+
    '<span class="capa-editorial-risco"></span>'+
    '</div>';
}
