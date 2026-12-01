import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const home = fs.readFileSync('_site/index.html','utf8');
const agenda = fs.readFileSync('_site/agenda.html','utf8');
assert.ok(!agenda.includes('<b>Brasil:</b>'),'Remover prefixo Brasil da agenda');
assert.ok(!agenda.includes('(EUA)'),'Nao exibir TV americana');
for(const asset of ['carrossel-home.css','carrossel-home.js']){
  assert.ok(fs.statSync(path.join('_site','assets',asset)).size>300,asset+' ausente ou vazio');
}
const match = home.match(/<section class="noticias-home"[\s\S]*?<\/section>/);
if (match) {
  const html = match[0];
  assert.ok(html.includes('class="noticia-pontos"'),'Navegacao com dots ausente');
  assert.ok(!html.includes('data-noticia-prev'),'Setas antigas ainda presentes');
  assert.ok(!html.includes('data-noticia-status'),'Contador antigo ainda presente');
  assert.ok(html.includes('data-cestinha-carrossel'),'Carrossel nao inicializado');
  const slides = [...html.matchAll(/class="noticia-slide(?:\s|\")/g)].length;
  assert.ok(slides>0&&slides<=5,'Quantidade de slides incorreta: '+slides);
  const links = [...html.matchAll(/href="([^"]+\/(?:jogo|rodada)\/[^"]+\.html)"/g)].map(m=>m[1]);
  assert.ok(links.length>=slides,'Slides sem destino valido');
  for(const link of links){
    const relative=link.replace(/^\.\//,'');
    assert.ok(fs.existsSync(path.join('_site',relative)),'Link interno quebrado: '+link);
  }
  assert.ok(html.includes('noticia-galeria-editorial'),'Galeria editorial nao encontrada');
  const artes=[...html.matchAll(/data-arte-id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(artes.length,slides,'Cada slide deve ter uma arte/ID');
  assert.equal(new Set(artes).size,artes.length,'Artigos repetidos no carrossel');
  const capas=[...html.matchAll(/data-capa-id="([^"]+)"[^>]*data-capa-tipo="(original|acervo|jogadores)"/g)];
  assert.ok(capas.length>=slides,'Todo destaque precisa de capa editorial');
  for(const [_,id,tipo] of capas){
    assert.ok(id && ['original','acervo','jogadores'].includes(tipo),'Tipo de arte invalido');
  }
  assert.ok(!html.includes('colagem-foto') && !html.includes('noticia-arena-foto'),
    'Uma foto realista generica apareceu no carrossel');
  assert.ok(html.includes('Artes editoriais ilustrativas das equipes'),
    'Credito editorial dos destaques ausente');
  if(html.includes('data-arte-id="rodada-2026-11-25"')){
    const esperadas=[
      'rodada-2026-11-25','jogo-401909325','jogo-401909317',
      'jogo-401909319','jogo-401909320'
    ];
    assert.equal(slides,5,'A rodada 25/11 deve ter os cinco destaques originais');
    for(const id of esperadas){
      const caminho=path.join('_site','assets','capas-editoriais',id+'.webp');
      assert.ok(fs.existsSync(caminho)&&fs.statSync(caminho).size>30000,
        'Arte editorial faltante ou pequena: '+id);
      assert.ok(new RegExp('data-capa-id="'+id+'"[^>]*data-capa-tipo="original"').test(html),
        'A noticia nao recebeu a arte especifica: '+id);
      assert.ok(html.includes('/capas-editoriais/'+id+'.webp'),
        'Imagem nao usada no destaque: '+id);
    }
    assert.ok(html.includes('capa-logos-oficiais'),
      'Logotipos oficiais dos confrontos ausentes');
  }
  if(html.includes('data-arte-id="rodada-2026-11-29"')){
    const esperado=['rodada-2026-11-29','jogo-401910052','jogo-401910059',
      'jogo-401910054','jogo-401910051'];
    assert.equal(slides,5,'Resumo 29/11 + quatro destaques devem gerar cinco slides');
    for(const id of esperado){
      assert.ok(html.includes('data-capa-id="'+id+'"'),
        'A imagem/colagem nao foi associada a noticia: '+id);
    }
    const capaResumo=path.join('_site','assets','capas-editoriais','rodada-2026-11-29.webp');
    assert.ok(fs.existsSync(capaResumo)&&fs.statSync(capaResumo).size>30000,
      'Arte do resumo da rodada 29/11 nao encontrada');
    assert.ok(/data-capa-id="rodada-2026-11-29"[^>]*data-capa-tipo="original"/.test(html),
      'Resumo ainda mostra fundo generico sem a arte pronta');
    for(const sigla of ['gs','sa','tor']){
      assert.ok(html.includes('/teamlogos/nba/500/scoreboard/'+sigla+'.png'),
        'Faltou logo oficial na arte da rodada: '+sigla);
    }
    assert.ok(html.includes('capa-logos-resumo'),
      'Escudos oficiais devem estar dentro da composicao do resumo');
    // O destaque dos Celtics pode alternar para a arte aprovada de Tatum,
    // enquanto Warriors x Clippers exibe DUAS artes premium de franquias.
    for(const id of ['jogo-401910052','jogo-401910059','jogo-401910054','jogo-401910051']){
      assert.ok(html.includes('data-capa-id="'+id+'"'),
        'O destaque perdeu o ID de arte correto: '+id);
    }
    for(const id of ['jogo-401910052','jogo-401910051']){
      const arquivo=path.join('_site','assets','capas-editoriais',id+'.webp');
      assert.ok(fs.existsSync(arquivo)&&fs.statSync(arquivo).size>150000,
        'Capa final dos confrontos nao foi preservada: '+id);
    }
    assert.ok(html.includes('/identidade/times-editoriais/BOS.webp'),
      'Mini-card Celtics nao utiliza a arte premium');
    assert.ok(html.includes('/identidade/times-editoriais/LAC.webp'),
      'Carrossel ou mini-card Clippers sem arte premium');
    assert.ok(html.includes('/identidade/times-editoriais/GS.webp'),
      'Duelo Warriors x Clippers nao usa a arte do Warriors');
    assert.ok(html.includes('data-estilo-preferido="jogadores"'),
      'Alternancia com arte de jogador nao solicitada');
    // Quando a arte de jogador estiver disponivel e aprovada no elenco,
    // deve ser exibida. Nos demais casos a composicao dos times prevalece.
    assert.ok(html.includes('data-estilo-aplicado="jogadores"'),
      'Arte aprovada de jogador nao aparece no carrossel');
    assert.ok(html.includes('data-estilo-aplicado="times"'),
      'Artes dos times nao aparecem no carrossel');
    const slides29=html.split('<article class="noticia-slide').slice(1)
      .map(p=>p.split('</article>')[0]);
    const cards29=html.split('class="noticia-mini"').slice(1)
      .map(p=>p.split('</a>')[0]);
    assert.ok(slides29.find(p=>p.includes('data-capa-id="jogo-401910054"'))
      ?.includes('/atletas-editoriais/MIA-3032977.webp'),'Faltou Giannis no slide Heat × Cavaliers');
    assert.ok(slides29.find(p=>p.includes('data-capa-id="jogo-401910051"'))
      ?.includes('/times-editoriais/MEM.webp'),'Faltou Memphis no slide Lakers × Grizzlies');
    assert.ok(cards29.find(p=>p.includes('data-capa-id="jogo-401910059"'))
      ?.includes('/atletas-editoriais/GS-4997536.webp'),'Faltou Gui Santos no card Warriors × Clippers');
    const cssCapas=fs.readFileSync('_site/assets/capas-noticias.css','utf8');
    assert.ok(cssCapas.includes('.capa-jogador-pintura'),
      'Estilo das capas com jogadores nao existe');

  }
  if(html.includes('data-arte-id="rodada-2026-11-30"')){
    const resumo=html.split('data-arte-id="rodada-2026-11-30"')[1].split('</article>')[0];
    const placas=[...resumo.matchAll(/class="capa-editorial-placa-arte" src="[^"]*\/times-editoriais\/([A-Z]+)\.webp/g)]
      .map(([,sigla])=>sigla);
    assert.deepEqual(placas,['DEN','DET','OKC','BOS'],
      'Cada retângulo sobreposto deve carregar a arte de sua própria franquia');
    for(const sigla of ['DEN','DET','OKC','BOS']){
      assert.ok(resumo.includes('/times-editoriais/'+sigla+'.webp'),
        'Arte da franquia ausente dentro da capa do resumo: '+sigla);
    }
    assert.equal((html.match(/class="noticia-mini"/g)||[]).length,3);
  }
  assert.ok(html.includes('noticia-creditos'),'Creditos editoriais ausentes');
  if(slides>1)assert.ok(html.includes('data-noticia-indice'),'Carrossel sem dots');
  console.log('Carrossel validado: '+slides+' noticias, '+links.length+' links internos existentes.');
} else {
  // Pode ocorrer em uma coleta inicial sem resenhas nem jogos.
  console.log('Sem conteudo editorial suficiente nesta coleta: fallback da home preservado.');
}

const galeria=fs.readFileSync('_site/artes.html','utf8');
assert.ok(galeria.includes('Galeria de artes editoriais'),'Pagina de artes nao gerada');
for(const equipe of ['BOS-4065648','DEN-3112335','OKC-4278073','ORL-4432573','MIA-3032977','GS-4997536']){
  assert.ok(galeria.includes(equipe+'.webp'),'Colagem nao apareceu na pagina de artes: '+equipe);
  assert.ok(fs.statSync(path.join('_site','assets','identidade','atletas-editoriais',equipe+'.webp')).size>20000,
    'Imagem nao publicada no build: '+equipe);
}
assert.ok(!home.includes('class="arte-vitrine"'), 'A galeria dos craques nao deve aparecer na pagina inicial');
assert.ok(galeria.includes('galeria-artes.css'),'CSS da galeria nao foi carregado');

assert.ok(galeria.includes('id="times"'),'Secao de escudos premium ausente');
for(const sigla of ['NY','MIA','GS','PHX','DEN','DAL','LAL','TOR','BOS','LAC','MEM']){
  assert.ok(galeria.includes('/identidade/times-editoriais/'+sigla+'.webp'),
    'Imagem premium de time nao apareceu na galeria: '+sigla);
  assert.ok(fs.statSync(path.join('_site','assets','identidade','times-editoriais',sigla+'.webp')).size>40000,
    'WebP da franquia nao publicado: '+sigla);
}

assert.ok(!home.includes('class="noticias-colecao"'), 'Nao mostrar galeria no topo do carrossel');
assert.ok(!home.includes('>Artes</span>'), 'Nao mostrar aba Artes na navegacao publica');
assert.ok(!home.includes('>Artes editoriais</a>'), 'Nao mostrar colecao no rodape');
assert.ok(!home.includes('coleção de craques'), 'Nao mostrar Artes no menu Mais');
assert.ok(home.includes('https://vgrijo-ferr.github.io/endzone/index.html'), 
  'Atalho Endzone nao aparece no topo do site');
assert.ok(home.includes('class="endzone-atalho"'), 'Link Endzone precisa ter o estilo de parceiro');
assert.ok(home.includes('aria-label="Visitar Endzone'), 'Link Endzone precisa ser acessivel');
const historico=fs.readFileSync('_site/acervo.html','utf8');
assert.ok(historico.includes('Arquivo de colagens do Cestinha'),'Pagina do acervo nao publicada');
assert.equal((historico.match(/class="arte-arquivo-card"/g)||[]).length,59,
  'Acervo historico deve apresentar 59 imagens unicas');
assert.ok(galeria.includes('./acervo.html'),'Galeria deve abrir acervo historico');
const manifesto=JSON.parse(fs.readFileSync('_site/assets/acervo-conversa/manifesto.json','utf8'));
assert.equal(manifesto.imagens.length,59,'Manifesto do acervo incompleto');
for (const item of manifesto.imagens) {
  assert.ok(fs.statSync(path.join('_site','assets','acervo-conversa','artes',item.arquivo)).size>20000,
    'Arte historica ausente ou danificada: '+item.arquivo);
}
console.log('Arquivo historico de 59 artes e vitrine acima da rodada validados.');

assert.ok(galeria.includes('Miami Heat · camisa 7'),'Camisa de Giannis desatualizada');
console.log('Galeria editorial validada com atletas, camisas e franquias atualizados.');

console.log('Agenda validada: prefixo Brasil e canais americanos ausentes.');

const js=fs.readFileSync('_site/assets/carrossel-home.js','utf8');
assert.ok(js.includes('INTERVALO = 6000'),'Autoplay deveria ocorrer a cada 6 segundos');
const css=fs.readFileSync('_site/assets/carrossel-home.css','utf8');
assert.ok(css.includes('Refinamento editorial'),'CSS de legibilidade nao aplicado');

// Verificacoes de identidade editorial: sem mencao corporativa e modulo progressivo.
for(const file of ['index.html','agenda.html','classificacao.html']){
  const html=fs.readFileSync('_site/'+file,'utf8');
  assert.ok(!html.includes('LiveMode'),'Rodape ainda contem LiveMode em '+file);
}
const visual=fs.readFileSync('_site/assets/visual-v6.js','utf8');
assert.ok(visual.includes('zone.append(section)'),'Modulo Explore nao esta no final da rodada');
assert.ok(visual.includes('v6-pick-photo'),'Mini-cards de exploracao sem area de foto');
assert.ok(!visual.includes("$('.sec-jogos',zone)?.before(section)"),'Modulo Explore ainda precede jogos');
console.log('Rodape e modulo Explore validados.');

assert.ok(fs.existsSync('_site/assets/capas-noticias.css'),'CSS das capas nao copiado');
assert.ok(fs.readFileSync('_site/assets/capas-noticias.css','utf8').includes('.capa-logo-medalhao'),'Escudo oficial em destaque ausente do layout');
const cssCapas=fs.readFileSync('_site/assets/capas-noticias.css','utf8');
assert.ok(cssCapas.includes('.capa-editorial-pronta') && cssCapas.includes('object-fit:contain'),
  'Capa ilustrativa deve ser exibida por inteiro');
assert.ok(cssCapas.includes('.capa-editorial-time'),'Fallback dos times nao estilizado');
assert.ok(css.includes('.acervo-composicao'),'Layout antigo de reserva nao encontrado');
assert.ok(css.includes('.acervo-atleta') && css.includes('.acervo-escudo'),'Camadas de colagem ausentes');
assert.ok(css.includes('@media(max-width:720px)'),'Layout mobile da galeria nao encontrado');


// Endzone: alvo grande para toque no celular, sem janela pop-up bloqueada.
const markupEndzone=home.match(/<a class="endzone-atalho"[^>]+>/);
assert.ok(markupEndzone,'Endzone ausente da home');
assert.ok(markupEndzone[0].includes('href="https://vgrijo-ferr.github.io/endzone/index.html"'),
  'URL Endzone incorreta');
assert.ok(!markupEndzone[0].includes('target="_blank"'),
  'Endzone nao deve depender de pop-up/aba nova no celular');
const estiloGlobal=fs.readFileSync('_site/assets/estilo.css','utf8');
assert.ok(estiloGlobal.includes('.painel-mais-veu[hidden]{display:none !important'),
  'Backdrop invisivel do menu Mais intercepta toques no celular');
assert.ok(estiloGlobal.includes('min-width:44px;min-height:44px'),
  'Endzone deve ter ao menos 44px de area de toque');

// Revisao editorial: nenhuma arte basica pode ser aprovada automaticamente.
// Somente um arquivo premium WebP na pasta do jogador pode seguir para aprovacao.
const revisar=fs.readFileSync('_site/revisar-artes.html','utf8');
const codigos=['ATL-4701230','BKN-3064514','CHA-4433287','CHI-4711294',
  'CLE-3908809','DAL-5041939','DET-4432166','GS-3975','HOU-3202','IND-4396993'];
assert.equal((revisar.match(/class="arte-revisao-card"/g)||[]).length,10,
  'Pagina de revisao deve conter dez artes');
for(const codigo of codigos){
  assert.ok(revisar.includes('data-arte-codigo="'+codigo+'"'),
    'Faltou codigo de revisao '+codigo);
}
assert.ok(revisar.includes('actions/workflows/revisar-arte.yml'),
  'Pagina de revisao sem acesso ao fluxo seguro do GitHub');
const manifestoNovas=JSON.parse(fs.readFileSync('_site/assets/acervo-times/manifesto.json','utf8'));
for(const [sigla,time] of Object.entries(manifestoNovas.times)){
  for(const j of time.jogadores){
    if(!j.colagem_editorial)continue;
    assert.ok(['aprovada','rejeitada','aguardando_premium','pendente',undefined].includes(j.revisao),
      'Revisao desconhecida: '+sigla+' '+j.id);
    if(j.revisao==='rejeitada')assert.ok(!revisar.includes('data-arte-codigo="'+sigla+'-'+j.id+'" class="aprovada"'),
      'Arte rejeitada nao pode parecer aprovada');
  }
}
// O workflow de decisao deve conseguir validar uma arte e nao alterar
// o manifesto durante um teste automatico.
const {execFileSync}=await import('node:child_process');
const antes=fs.readFileSync('site/assets/acervo-times/manifesto.json','utf8');
const premium='site/assets/acervo-times/ATL/jogadores/jalen-johnson-4701230/colagem-premium.webp';
for(const decisao of ['aprovar','rejeitar']){
  const command=()=>execFileSync(process.execPath,['scripts/revisar-arte.js','ATL-4701230',decisao,'--dry-run'],{stdio:'pipe'});
  if(fs.existsSync(premium))assert.doesNotThrow(command,'Premium existente deve passar em simulacao');
  else assert.throws(command,'Sem WebP, a aprovacao do SVG basico deve ser recusada');
}
assert.ok(!revisar.includes('/jogadores/jalen-johnson-4701230/colagem-editorial.svg'),
  'Painel nao pode mostrar os SVGs basicos do lote');
assert.equal(fs.readFileSync('site/assets/acervo-times/manifesto.json','utf8'),antes,
  'Simulacao da revisao nao pode modificar estados');

console.log('Atalho Endzone mobile e aprovacao/rejeicao das artes verificados.');
