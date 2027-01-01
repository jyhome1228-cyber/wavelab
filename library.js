(()=>{
const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
const query=$('.bar input');
if(!query){
 for(const link of document.querySelectorAll('.back')) link.href='portfolio.html'+location.search+'#'+location.pathname.split('/').pop().slice(0,-5);
 return;
}
const rows=[...document.querySelectorAll('[data-tags]')],buttons=[...document.querySelectorAll('.choices button')];
query.value=params.get('q')||'';
let group=buttons.find(b=>b.textContent===params.get('type'))||buttons[0];
function filter(){
 const norm=t=>t.toLowerCase().replace(/\s/g,'');
 const key=norm(query.value),url=new URL(location.href);
 url.search='';url.hash='';
 if(query.value)url.searchParams.set('q',query.value);
 if(group!==buttons[0])url.searchParams.set('type',group.textContent);
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===group)));
 let n=0;
 for(const r of rows){
 r.hidden=!(group===buttons[0]||r.dataset.tags.split(' ').includes(group.textContent))||!norm(r.textContent+r.dataset.key+r.dataset.tags).includes(key);
 if(!r.hidden)n++;
 if(r.matches('a')){r.id=r.getAttribute('href').split('.')[0];r.href=r.id+'.html'+url.search;r.style.scrollMarginTop='100px'}
 }
 $('#count').textContent=n?'전체 '+rows.length+'건 중 '+n+'건':'일치하는 항목이 없습니다.';
 $('#clear').hidden=!!n;
 if(location.protocol!=='file:')history.replaceState(null,'',url);
}
buttons.forEach(b=>b.onclick=()=>{group=b;filter()});
query.oninput=filter;
$('#clear').onclick=()=>{query.value='';group=buttons[0];filter()};
const hash=location.hash.slice(1);filter();
if(hash)document.getElementById(hash)?.scrollIntoView();
const compare=$('#compare');
if(compare){
const boxes=[...document.querySelectorAll('.stock input')];
const jump=document.createElement("button");jump.className="jump";jump.onclick=()=>compare.scrollIntoView({behavior:"instant"});document.body.append(jump);
function render(){
 const chosen=boxes.filter(c=>c.checked);
 boxes.forEach(c=>c.disabled=chosen.length>=3&&!c.checked);
 compare.hidden=!chosen.length;
 jump.hidden=!chosen.length;jump.textContent="비교 보기 ("+chosen.length+" / 3)";
 compare.replaceChildren();
 for(const c of chosen){
 const row=document.createElement('div'),article=c.closest('article');
 for(const tag of ['h2','b','p','p:last-of-type']){
 const el=document.createElement(tag==='h2'?'strong':'span');el.textContent=article.querySelector(tag).textContent;row.append(el)
 }
 const remove=document.createElement('button');remove.textContent='제외';remove.onclick=()=>{c.checked=false;render()};row.append(remove);compare.append(row)
 }
}
boxes.forEach(c=>c.onchange=render);render();
}
})();
