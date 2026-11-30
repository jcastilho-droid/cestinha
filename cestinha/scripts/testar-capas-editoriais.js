import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './lib/util.js';
import { ARTES_TIMES, arteDoTime, capaEspecifica, renderizarCapaEditorial } from './lib/capas-home.js';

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
assert.equal(Object.keys(ARTES_TIMES).length,8,'Inventario de artes de times mudado');
for(const sigla of Object.keys(ARTES_TIMES)){
  const f=path.join(origem,'identidade','times-editoriais',sigla+'.webp');
  assert.ok(fs.existsSync(f)&&fs.statSync(f).size>50000,'Arte do time ausente: '+sigla);
  assert.ok(arteDoTime(sigla).includes(sigla+'.webp'),'Arte de time nao encontrada: '+sigla);
}
const SA={sigla:'SA',cor:'#111111',nome:'San Antonio Spurs',
  logo:'https://a.espncdn.com/i/teamlogos/nba/500/sa.png'};
const POR={sigla:'POR',cor:'#c52234',nome:'Portland Trail Blazers',
  logo:'https://a.espncdn.com/i/teamlogos/nba/500/por.png'};
const jogo={arteId:'jogo-401909325',tipo:'JOGO IMPERDIVEL',
  titulo:'Spurs e Portland',visitante:SA,casa:POR};
const art=renderizarCapaEditorial(jogo,'.',{indice:0});
assert.ok(art.includes('data-capa-tipo="original"'),'Jogo nao usa capa pronta');
assert.ok(art.includes('capa-logos-oficiais'),'Faltou referencia oficial dos escudos');
assert.ok(!art.includes('acervo-atleta'),'Capa nao pode conter arte de atleta como fallback');
const desconhecido=renderizarCapaEditorial({...jogo,arteId:'jogo-999999'},'.');
assert.ok(desconhecido.includes('data-capa-tipo="acervo"'),
  'Jogo novo deveria usar composicao de times em vez de imagem generica');
assert.ok(desconhecido.includes('capa-editorial-logo-central'),
  'Composicao de time precisa dos escudos oficiais');
assert.ok(!desconhecido.includes('jogadores/'),'Imagem incorreta de atleta no fallback');
const mini=renderizarCapaEditorial(jogo,'.',{mini:true});
assert.ok(mini.includes('data-capa-tipo="acervo"'),
  'Cartao pequeno deve variar a ilustracao do slide maior');
console.log('Capas editoriais verificadas: 5 artes exclusivas, 8 franquias individuais e fallback sem atletas.');
