// Aprovacao/rejeicao manual do primeiro lote editorial.
// Invocado somente pelo workflow_dispatch de um colaborador com acesso
// ao repositorio. Nunca deve ser chamado a partir do navegador publico.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ,lerJson } from './lib/util.js';

const key=String(process.argv[2]||'').trim();
const decision=String(process.argv[3]||'').trim();
if(!/^[A-Z]{2,5}-\d+$/.test(key))throw Error('Use SIGLA-ID, exemplo ATL-4701230');
if(!['aprovar','rejeitar'].includes(decision))throw Error('Decisao deve ser aprovar ou rejeitar');
const [sigla,id]=key.split('-');
const dir=path.join(RAIZ,'site','assets','acervo-times');
const config=lerJson(path.join(RAIZ,'config','acervo-jogadores.json'));
const manifestPath=path.join(dir,'manifesto.json');
const manifest=lerJson(manifestPath);
const pessoa=config?.times?.[sigla]?.find(p=>String(p.id)===id);
const entry=manifest?.times?.[sigla]?.jogadores?.find(p=>String(p.id)===id);
const elenco=lerJson(path.join(RAIZ,'data','times',sigla+'.json'));
if(!pessoa||!entry||!elenco)throw Error('Arte nao cadastrada no acervo');
if(!elenco.elenco.some(p=>String(p.id)===id && p.nome===pessoa.nome))
 throw Error('O jogador nao esta no elenco atual. Revise a associacao antes de aprovar');
if(entry.nome!==pessoa.nome)throw Error('Nome inconsistente no manifesto');
// Nunca aprovar o SVG simplificado do primeiro lote.
const slug=pessoa.nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const rel=entry.colagem_premium;
const expected='jogadores/'+slug+'-'+id+'/colagem-premium.webp';
if(rel!==expected)throw Error('Caminho da colagem premium nao cadastrado');
const file=path.resolve(dir,sigla,rel);
if(!file.startsWith(path.resolve(dir)+path.sep))throw Error('Arquivo fora da biblioteca');
if(!fs.existsSync(file)||fs.statSync(file).size<65000)
 throw Error('Arte premium ainda nao carregada: '+rel+'. SVG basico nao e aprovavel.');
const webp=fs.readFileSync(file);
if(webp.toString('ascii',0,4)!=='RIFF'||webp.toString('ascii',8,12)!=='WEBP')
 throw Error('Arquivo nao e WebP valido');

const novo=decision==='aprovar'?'aprovada':'rejeitada';
const dryRun=process.argv.includes('--dry-run');
if(!dryRun){
  entry.revisao=novo;
  entry.revisado_em=new Date().toISOString();
  entry.observacao=novo==='aprovada'
    ?'Revisao manual confirmada. Disponivel para noticias com jogador e time correspondentes.'
    :'Reprovada; manter no acervo, mas nao usar automaticamente no site.';
  fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
}
console.log(key+' | '+entry.nome+' | '+novo+(dryRun?' (simulacao sem salvar)':''));
