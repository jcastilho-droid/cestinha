// Relatorio de artes faltantes da home para GitHub Issues.
// Nao gera imagens e nao faz chamadas pagas. O pedido eh revisado manualmente.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ, lerJson } from './lib/util.js';
import { diagnosticarArteEditorial } from './lib/capas-home.js';

const arquivo=path.resolve(RAIZ,process.env.CESTINHA_ART_MANIFEST||'.cache/artes-home.json');
const destino=path.resolve(RAIZ,'.cache/pedidos-artes.json');
function roster(sigla) {return lerJson(path.join(RAIZ,'data','times',sigla+'.json'));}
const arquivoEscrito=path.resolve(process.argv[1]||'')===fileURLToPath(import.meta.url);

export function checarPendencias(manifesto){
  if(!Array.isArray(manifesto?.noticias))throw new Error('Manifesto de noticias invalido');
  const siglas=new Set([...manifesto.noticias,...(manifesto.minis||[])].flatMap(n=>n.siglas||[]));
  const rosters=[...siglas].map(roster).filter(Boolean);
  const timesPorId=new Map(rosters.map(t=>[String(t.id),t]));
  const pedidos=new Map();
  const observacoes=[];
  for(const [mini,lista] of [[false,manifesto.noticias],[true,manifesto.minis||[]]]){
    lista.forEach((n,i)=>{
      const teams=(n.siglas||[]).map(sigla=>rosters.find(t=>t.sigla===sigla)).filter(Boolean);
      const noticia={arteId:n.arteId,titulo:n.titulo,jogadores:n.jogadores||[],
        tipo:n.tipo,visitante:teams[0],casa:teams[1],
        timesResumo:n.arteId?.startsWith('rodada-')?teams:[]};
      const estado=diagnosticarArteEditorial(noticia,{indice:i,mini,timesPorId});
      const lugar=mini?'card menor':'slide';
      observacoes.push({id:n.arteId,lugar,estiloPreferido:estado.preferido,
        estiloAplicado:estado.aplicado,arteEspecifica:!!estado.especifica,
        times:teams.map(t=>t.sigla)});
      for(const sigla of estado.faltamTimes){
        const chave='time:'+sigla;
        if(!pedidos.has(chave))pedidos.set(chave,{tipo:'time',sigla,
          descricao:'Arte premium exclusivamente da franquia '+sigla+
            ' (escudo oficial, cultura e cidade, sem jogadores ou placar)',
          noticias:[]});
        pedidos.get(chave).noticias.push(lugar+' '+n.arteId);
      }
      if(estado.precisaJogador && !estado.resumo){
        const nomes=(n.jogadores||[]).slice(0,4);
        const alvo=nomes.length?nomes.join(', '):n.titulo;
        const chave='jogador:'+n.arteId;
        if(!pedidos.has(chave))pedidos.set(chave,{
          tipo:'jogador',sigla:(n.siglas||[]).join(' x '),
          descricao:'Criar arte de um protagonista realmente citado na noticia: '+alvo+
            ' (confirmar equipe e camisa atuais; preferir imagem sem numero)',
          noticias:[]});
        pedidos.get(chave).noticias.push(lugar+' '+n.arteId);
      }
      if(!mini&&!estado.especifica&&!estado.composicaoCompleta&&!estado.atleta){
        const chave='capa:'+n.arteId;
        if(!pedidos.has(chave))pedidos.set(chave,{tipo:'capa',
          sigla:(n.siglas||[]).join(' x '),
          descricao:'Criar capa exclusiva em colagem editorial para: '+n.titulo+
            ' (escudos oficiais das equipes, sem placares)',
          noticias:[]});
        pedidos.get(chave).noticias.push(lugar+' '+n.arteId);
      }
    });
  }
  return {rodada:manifesto.rodada,
    pedidos:[...pedidos.values()].map(p=>({...p,noticias:[...new Set(p.noticias)]})),
    observacoes};
}

if(arquivoEscrito){
  if(!fs.existsSync(arquivo)){console.log('Sem manifesto de destaques; nenhum alerta.');process.exit(0);}
  const relatorio=checarPendencias(JSON.parse(fs.readFileSync(arquivo,'utf8')));
  fs.mkdirSync(path.dirname(destino),{recursive:true});
  fs.writeFileSync(destino,JSON.stringify(relatorio,null,2));
  const msg='Verificacao de artes do Cestinha: '+relatorio.observacoes.length+
    ' posicoes, '+relatorio.pedidos.length+' pedidos pendentes.';
  console.log(msg);
  for(const p of relatorio.pedidos)console.log('  ['+p.tipo+'] '+p.sigla+' — '+p.descricao);
  if(process.env.GITHUB_STEP_SUMMARY)
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'\n### Artes pendentes\n'+msg+
      '\n'+(relatorio.pedidos.length?relatorio.pedidos.map(p=>'- '+p.descricao).join('\n'):'Nenhuma arte pendente.')+'\n');
}
