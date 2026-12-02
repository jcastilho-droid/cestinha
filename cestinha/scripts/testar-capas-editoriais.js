import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './lib/util.js';
import { SIGLAS } from './lib/acervo.js';
import { ARTES_TIMES, arteDoTime, capaEspecifica, renderizarCapaEditorial, estiloPreferido, diagnosticarArteEditorial } from './lib/capas-home.js';

const ids=['rodada-2026-11-25','jogo-401909325','jogo-401909317',
  'jogo-401909319','jogo-401909320'];
const origem=path.join(RAIZ,'site','assets');
for(const id of ids){
  const arquivo=path.join(origem,'capas-editoriais',id+'.webp');
  assert.ok(fs.existsSync(arquivo),'Capa ausente: '+id);
  const b=fs.readFileSync(arquivo);
  assert.ok(b.length>30000 && b.toString('ascii',0,4)==='RIFF' &&
    b.toString('ascii',8,12)==='WEBP','Capa nao e WebP valido: '+id);
  assert.ok(capaEspecifica(id).includes(id+'.webp'),'Capa especifica nao selecionada');
}
assert.equal(capaEspecifica('../../segredo'),'', 'ID de capa inseguro');
assert.deepEqual(Object.keys(ARTES_TIMES).sort(),[...SIGLAS].sort(),
  'O acervo deve ter uma arte editorial para cada franquia');
for(const sigla of SIGLAS){
  const f=path.join(origem,'identidade','times-editoriais',sigla+'.webp');
  const b=fs.readFileSync(f);
  assert.ok(b.length>50000 && b.toString('ascii',0,4)==='RIFF' &&
    b.toString('ascii',8,12)==='WEBP','Arte de time inválida: '+sigla);
  assert.ok(arteDoTime(sigla).includes(sigla+'.webp'),'Arte de time nao encontrada: '+sigla);
}
const SA={sigla:'SA',cor:'#111111',nome:'San Antonio Spurs',
  logo:'https://a.espncdn.com/i/teamlogos/nba/500/sa.png'};
const POR={sigla:'POR',cor:'#c52234',nome:'Portland Trail Blazers',
  logo:'https://a.espncdn.com/i/teamlogos/nba/500/por.png'};
const jogo={arteId:'jogo-401909325',tipo:'JOGO IMPERDIVEL',
  titulo:'Spurs e Portland',visitante:SA,casa:POR};
const jogoComArteEmFalta={...jogo,casa:{...POR,sigla:'TESTE'}};
const dueloCompleto=renderizarCapaEditorial(jogo,'.',{indice:0});
for(const sigla of ['SA','POR']){
  assert.ok(dueloCompleto.includes('times-editoriais/'+sigla+'.webp'),
    'O duelo deve usar as artes de ambas as franquias');
}
const art=renderizarCapaEditorial(jogoComArteEmFalta,'.',{indice:0});
assert.ok(art.includes('data-capa-tipo="original"'),'Jogo nao usa capa pronta');
assert.ok(art.includes('jogo-401909325.webp'),'Capa pronta deve preservar a imagem original');
assert.doesNotMatch(art,/capa-logos-oficiais|capa-logo-medalhao/,
  'Capa pronta deve aparecer sem plaquinhas sobrepostas');
assert.ok(!art.includes('acervo-atleta'),'Capa nao pode conter arte de atleta como fallback');
const desconhecido=renderizarCapaEditorial({...jogoComArteEmFalta,arteId:'jogo-999999'},'.');
assert.ok(desconhecido.includes('data-capa-tipo="acervo"'),
  'Jogo novo deveria usar composicao de times em vez de imagem generica');
assert.ok(desconhecido.includes('capa-editorial-logo-central'),
  'Composicao de time precisa dos escudos oficiais');
assert.ok(!desconhecido.includes('jogadores/'),'Imagem incorreta de atleta no fallback');
const mini=renderizarCapaEditorial(jogoComArteEmFalta,'.',{mini:true});
assert.ok(mini.includes('data-capa-tipo="original"') && mini.includes('jogo-401909325.webp'),
  'Cartao pequeno deve usar a capa especifica quando falta uma arte de franquia');

for(const sigla of ['BOS','LAC']){
  assert.ok(arteDoTime(sigla).endsWith('.webp?v='+fs.statSync(path.join(origem,'identidade','times-editoriais',sigla+'.webp')).size),
    'Arte premium ausente para '+sigla);
}
assert.equal(estiloPreferido(0),'times');
assert.equal(estiloPreferido(1),'jogadores');
assert.equal(estiloPreferido(2),'times');
assert.equal(estiloPreferido(3),'jogadores');
const BOS={sigla:'BOS',id:'2',nome:'Boston Celtics',
  cor:'#008348',logo:'https://a.espncdn.com/i/teamlogos/nba/500/scoreboard/bos.png'};
const LAC={sigla:'LAC',id:'12',nome:'LA Clippers',
  cor:'#12173f',logo:'https://a.espncdn.com/i/teamlogos/nba/500/scoreboard/lac.png'};
const GS={sigla:'GS',id:'9',nome:'Golden State Warriors',
  cor:'#fdb927',logo:'https://a.espncdn.com/i/teamlogos/nba/500/scoreboard/gs.png'};
const casoClippers=renderizarCapaEditorial({
  arteId:'jogo-401910059',titulo:'Warriors derrota Clippers',
  visitante:LAC,casa:GS,tipo:'NA RODADA'
},'.',{indice:2,timesPorId:new Map()});
assert.ok(casoClippers.includes('times-editoriais/LAC.webp'),
  'Arte premium dos Clippers nao foi incorporada ao carrossel');
assert.ok(casoClippers.includes('times-editoriais/GS.webp'),
  'Arte premium dos Warriors nao foi incorporada ao carrossel');
const miniCeltics=renderizarCapaEditorial({arteId:'jogo-401910052',
  titulo:'Wembanyama faz 40 e Spurs vence Celtics',
  visitante:SA,casa:BOS},'.',{mini:true,indice:0});
assert.ok(miniCeltics.includes('times-editoriais/BOS.webp'),
  'Mini-card nao exibe a arte premium dos Celtics');
const miniClippers=renderizarCapaEditorial({arteId:'jogo-401910059',
  titulo:'Gui Santos decide diante do Clippers',
  visitante:GS,casa:LAC},'.',{mini:true,indice:1});
assert.ok(miniClippers.includes('times-editoriais/LAC.webp'),
  'Mini-card nao exibe a arte premium dos Clippers');
assert.ok(diagnosticarArteEditorial({arteId:'jogo-401910059',
  titulo:'Gui Santos decide diante do Clippers',visitante:GS,casa:LAC},
  {indice:1}).precisaJogador,
  'Quando faltar atleta aprovado, deve existir pedido para criar arte');

console.log('Capas editoriais verificadas: 5 artes exclusivas, '+Object.keys(ARTES_TIMES).length+
  ' franquias individuais e fallback sem atletas.');
