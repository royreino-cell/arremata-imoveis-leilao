'use strict';
var D=window.DADOS;
var BANCOS=['Caixa','Banco do Brasil','Bradesco','Itaú','Santander'];
var estado={tab:'atuais',busca:'',cidade:'',banco:'',ordem:'desconto',hist:'sairam',detalhe:null};
function brl(v){return v==null?'—':Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function desconto(i){if(!i.avaliacao||!i.preco)return null;return Math.round((1-i.preco/i.avaliacao)*100);}
function dataBR(s){if(!s)return'—';var p=String(s).slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:s;}
document.getElementById('atualizado').textContent='Atualizado em '+dataBR(D.atualizado_em)+' · '+D.total+' imóveis atuais';
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){
  estado.tab=b.dataset.tab;estado.detalhe=null;
  document.querySelectorAll('#tabs button').forEach(function(x){x.classList.toggle('ativo',x===b);});
  render();};});
function cidades(){var s={};D.atuais.forEach(function(i){s[i.cidade]=1;});return Object.keys(s).sort();}
function filtrados(){
  var q=estado.busca.toLowerCase();
  var lista=D.atuais.filter(function(i){
    if(estado.cidade&&i.cidade!==estado.cidade)return false;
    if(estado.banco&&i.banco!==estado.banco)return false;
    if(q&&JSON.stringify(i).toLowerCase().indexOf(q)<0)return false;
    return true;});
  lista.sort(function(a,b){
    if(estado.ordem==='preco-menor')return a.preco-b.preco;
    if(estado.ordem==='preco-maior')return b.preco-a.preco;
    return (desconto(b)||0)-(desconto(a)||0);});
  return lista;}
function card(i,idx){
  var d=desconto(i);
  return '<article class="card" data-idx="'+idx+'">'+
    (i.foto?'<img src="'+i.foto+'" alt="Foto do imóvel">':'<div class="semfoto">🏠</div>')+
    '<div class="corpo"><span class="preco">'+brl(i.preco)+'</span>'+
    (d>0?'<span class="desconto">-'+d+'%</span>':'')+
    '<div class="meta"><b>'+esc(i.tipo||'Imóvel')+'</b> · '+esc(i.bairro||'')+', '+esc(i.cidade)+'<br>'+
    esc(i.endereco||'')+'<br>'+esc(i.modalidade||'')+
    (i.avaliacao?'<br>Avaliação: '+brl(i.avaliacao):'')+
    (i.prazo?'<br>Prazo: '+esc(i.prazo):'')+'</div></div></article>';}
function renderAtuais(){
  var lista=filtrados(),html='<div class="controles">'+
    '<input id="busca" type="search" placeholder="Buscar bairro, cidade, endereço..." value="'+esc(estado.busca)+'">'+
    '<div class="linha"><select id="cidade"><option value="">Todas as cidades</option>'+
    cidades().map(function(c){return '<option'+(estado.cidade===c?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select>'+
    '<select id="banco"><option value="">Todos os bancos</option>'+
    BANCOS.map(function(b){return '<option'+(estado.banco===b?' selected':'')+'>'+esc(b)+'</option>';}).join('')+'</select></div>'+
    '<select id="ordem"><option value="desconto">Maior desconto</option>'+
    '<option value="preco-menor"'+(estado.ordem==='preco-menor'?' selected':'')+'>Menor preço</option>'+
    '<option value="preco-maior"'+(estado.ordem==='preco-maior'?' selected':'')+'>Maior preço</option></select></div>';
  if(!lista.length)html+='<p>Nenhum imóvel com esses filtros.</p>';
  BANCOS.forEach(function(banco){
    var grupo=lista.filter(function(i){return i.banco===banco;});
    if(estado.banco&&estado.banco!==banco)return;
    html+='<h2 class="banco">'+esc(banco)+' ('+grupo.length+')</h2>';
    if(!grupo.length)html+='<p class="meta">Nenhum imóvel no filtro atual.</p>';
    grupo.forEach(function(i){html+=card(i,D.atuais.indexOf(i));});});
  html+='<p class="meta">Ocupação, débitos e prazos precisam ser conferidos no edital e na matrícula antes de qualquer lance.</p>';
  document.getElementById('app').innerHTML=html;
  document.getElementById('busca').oninput=function(e){estado.busca=e.target.value;renderAtuais();
    var el=document.getElementById('busca');el.focus();el.setSelectionRange(el.value.length,el.value.length);};
  document.getElementById('cidade').onchange=function(e){estado.cidade=e.target.value;renderAtuais();};
  document.getElementById('banco').onchange=function(e){estado.banco=e.target.value;renderAtuais();};
  document.getElementById('ordem').onchange=function(e){estado.ordem=e.target.value;renderAtuais();};
  document.querySelectorAll('.card').forEach(function(c){c.onclick=function(){estado.detalhe=Number(c.dataset.idx);render();window.scrollTo(0,0);};});}
function timeline(chave){
  var h=D.historico.filter(function(x){return x.chave===chave;})[0];
  if(!h)return'';
  return '<h3>Linha do tempo</h3><div class="timeline">'+h.eventos.map(function(e){
    return '<div><b>'+dataBR(e.data)+'</b> — '+esc(e.texto)+
      (e.de?' de '+brl(e.de)+' para '+brl(e.preco):(e.preco?' · '+brl(e.preco):''))+'</div>';}).join('')+'</div>';}
function renderDetalhe(){
  var i=D.atuais[estado.detalhe],d=desconto(i);
  function linha(k,v){return v==null||v===''?'':'<tr><td>'+k+'</td><td>'+esc(v)+'</td></tr>';}
  document.getElementById('app').innerHTML='<div class="detalhe">'+
    '<button class="voltar" id="voltar">← Voltar</button>'+
    (i.foto?'<img src="'+i.foto+'" alt="Foto do imóvel">':'')+
    '<h2>'+esc(i.tipo||'Imóvel')+' — '+esc(i.bairro||'')+', '+esc(i.cidade)+'</h2>'+
    '<span class="preco">'+brl(i.preco)+'</span>'+(d>0?'<span class="desconto">-'+d+'% sobre a avaliação</span>':'')+
    '<table>'+linha('Banco',i.banco)+linha('Código',i.numero)+linha('Endereço',i.endereco)+
    linha('Modalidade',i.modalidade)+linha('Avaliação',i.avaliacao?brl(i.avaliacao):null)+
    linha('Financiamento',i.financiamento==null?null:(i.financiamento?'Aceita':'Não aceita'))+
    linha('FGTS',i.fgts==null?null:(i.fgts?'Aceita':'Não aceita'))+
    linha('Prazo',i.prazo)+'</table>'+
    (i.link_oficial?'<a class="acao" target="_blank" rel="noopener" href="'+esc(i.link_oficial)+'">Ver anúncio oficial</a>':'')+
    '<h3>Comparado ao mercado</h3><div class="aviso">Comparáveis de imóveis parecidos na mesma região ainda não foram coletados. '+
    'Quando a coleta diária estiver rodando, esta seção mostrará preços pedidos em portais como a Netimóveis, sem misturar com o desconto sobre a avaliação.</div>'+
    timeline(i.banco+'|'+i.numero)+
    '<p class="meta">Ocupação, débitos e prazos precisam ser conferidos no edital e na matrícula antes de qualquer lance.</p></div>';
  document.getElementById('voltar').onclick=function(){estado.detalhe=null;render();};}
function renderHistorico(){
  var f=estado.hist;
  var lista=D.historico.filter(function(h){
    if(f==='sairam')return !h.ativo;
    if(f==='preco')return h.preco_mudou;
    return h.voltou;});
  var html='<div class="filtros">'+
    [['sairam','Saíram'],['preco','Preço mudou'],['voltaram','Voltaram']].map(function(x){
      return '<button data-f="'+x[0]+'" class="'+(f===x[0]?'ativo':'')+'">'+x[1]+'</button>';}).join('')+'</div>'+
    '<p class="meta">'+lista.length+' imóvel(is) · histórico desde 12/12/2026, só texto para não ocupar espaço.</p>';
  lista.forEach(function(h){
    html+='<div class="hist"><b>'+esc(h.tipo||'Imóvel')+'</b> · '+esc(h.bairro||'')+', '+esc(h.cidade)+
      '<br>'+esc(h.banco)+' · '+esc(h.modalidade||'')+' · último preço <b>'+brl(h.ultimo_preco)+'</b>'+
      (h.ativo?'<br>Atualmente na lista':'<br><span class="saiu">Saiu em '+dataBR(h.saiu_em)+'</span>')+
      h.eventos.filter(function(e){return e.tipo==='preco'||e.tipo==='voltou';}).map(function(e){
        return '<br>'+dataBR(e.data)+' — '+esc(e.texto)+(e.de?' de '+brl(e.de)+' para '+brl(e.preco):'');}).join('')+
      '</div>';});
  document.getElementById('app').innerHTML=html;
  document.querySelectorAll('.filtros button').forEach(function(b){b.onclick=function(){estado.hist=b.dataset.f;renderHistorico();};});}
function render(){
  if(estado.detalhe!=null)return renderDetalhe();
  if(estado.tab==='historico')return renderHistorico();
  renderAtuais();}
render();
