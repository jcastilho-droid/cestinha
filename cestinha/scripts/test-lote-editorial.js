// Verifica exclusivamente as artes premium geradas e salvas para revisao.
// SVG simplificado do lote antigo nao e uma arte aprovada.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {RAIZ,lerJson} from './lib/util.js';

const siglas=['ATL','BKN','CHA','CHI','CLE','DAL','DET','GS','HOU','IND'];
const cfg=lerJson(path.join(RAIZ,'config','acervo-jogadores.json'));
const m=lerJson(path.join(RAIZ,'site','assets','acervo-times','manifesto.json'));
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let total=0;
for(const sigla of siglas){
 const atleta=cfg.times[sigla]?.[0];
 const team=lerJson(path.join(RAIZ,'data','times',sigla+'.json'));
 assert.ok(atleta&&team);
 assert.ok(team.elenco.some(p=>String(p.id)===String(atleta.id)&&p.nome===atleta.nome),
  'Jogador de outra equipe: '+sigla);
 const rel='jogadores/'+slug(atleta.nome)+'-'+atleta.id+'/colagem-premium.webp';
 const person=m.times[sigla].jogadores.find(p=>String(p.id)===String(atleta.id));
 assert.equal(person?.colagem_premium,rel,'Arquivo premium incorreto no manifesto: '+sigla);
 assert.ok(['pendente','aprovada','rejeitada'].includes(person.revisao),
   'A arte premium deve ter estado definido: '+sigla);
 const f=path.join(RAIZ,'site','assets','acervo-times',sigla,rel);
 const data=fs.readFileSync(f);
 assert.ok(data.length>65000,'Arte premium pequena ou vazia: '+sigla);
 assert.equal(data.toString('ascii',0,4),'RIFF','Formato RIFF esperado: '+sigla);
 assert.equal(data.toString('ascii',8,12),'WEBP','Formato WebP esperado: '+sigla);
 const publ=path.join(RAIZ,'_site','assets','acervo-times',sigla,rel);
 assert.ok(fs.statSync(publ).size===data.length,'Arte premium nao publicada corretamente: '+sigla);
 total++;
}
assert.equal(total,10);
console.log('[premium] Dez WebPs originais verificados por elenco, manifesto e publicacao.');
