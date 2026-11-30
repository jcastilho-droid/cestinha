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
  'Associacao desatualizada: '+sigla);
 const rel='jogadores/'+slug(atleta.nome)+'-'+atleta.id+'/colagem-editorial.svg';
 const arquivo=path.join(RAIZ,'site','assets','acervo-times',sigla,rel);
 assert.equal(m.times[sigla].jogadores.find(p=>p.id===atleta.id)?.colagem_editorial,rel);
 assert.ok(fs.statSync(arquivo).size>100000,'Arte editorial vazia/pequena: '+sigla);
 const svg=fs.readFileSync(arquivo,'utf8');
 assert.ok(svg.includes('viewBox="0 0 900 1125"'),'Proporcao incorreta: '+sigla);
 assert.ok((svg.match(/data:image\/(?:png|jpeg|webp);base64,/g)||[]).length>=2,
  'Retrato/escudo nao estao incorporados: '+sigla);
 assert.ok(!/<script|<text(?:\s|>)/i.test(svg),'SVG nao deve incluir scripts ou numeros em texto: '+sigla);
 const publicacao=path.join(RAIZ,'_site','assets','acervo-times',sigla,rel);
 assert.ok(fs.statSync(publicacao).size>100000,'Arte nao foi copiada para site: '+sigla);
 total++;
}
assert.equal(total,10);
console.log('[lote01] 10 artes ilustradas conferidas com os elencos e publicadas.');
