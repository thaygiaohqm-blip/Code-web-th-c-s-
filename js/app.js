(function(){
'use strict';
var SUBJ=window.SUBJECTS||[];
var app=document.getElementById('app');
var cur={key:null};
var pendingOpen=null;
var store={
  get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
var done=store.get('mba-done',{});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function strip(h){return String(h).replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim()}
function math(el){
  if(window.renderMathInElement){
    try{renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],ignoredClasses:['slide-raw'],throwOnError:false})}catch(e){}
  }
}
/* theme */
var root=document.documentElement,tb=document.getElementById('theme'),tt=document.getElementById('theme-t');
function isDark(){var t=root.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
function paintTheme(){tt.textContent=isDark()?'Sáng':'Tối'}
var savedT=store.get('mba-theme',null);if(savedT)root.setAttribute('data-theme',savedT);paintTheme();
tb.addEventListener('click',function(){var n=isDark()?'light':'dark';root.setAttribute('data-theme',n);store.set('mba-theme',n);paintTheme()});

function findSubject(id){return SUBJ.filter(function(s){return s.id===id})[0]}
function secKey(s,t,sec){return s.id+'-'+t.id+'-'+sec.id}
function pct(s){var n=0,d=0;s.topics.forEach(function(t){t.sections.forEach(function(sec){d++;if(done[secKey(s,t,sec)])n++})});return d?Math.round(100*n/d):0}
function pctT(s,t){var n=0;t.sections.forEach(function(sec){if(done[secKey(s,t,sec)])n++});return Math.round(100*n/t.sections.length)}
function nSlides(s){return s.topics.reduce(function(a,t){return a+t.slides.length},0)}

/* views */
function home(){
  cur.key='home';document.title='Góc học thạc sĩ';
  var h='<section class="hero"><h1>Góc học thạc sĩ</h1><p>Bài giảng được sắp xếp lại để học dễ hơn: có phần hiểu nhanh, công thức, ví dụ số, lưu ý dễ nhầm và câu hỏi tự kiểm tra. Mỗi môn học gồm toàn bộ nội dung slide gốc.</p></section><div class="grid">';
  SUBJ.forEach(function(s){
    h+='<a class="card" href="#'+s.id+'"><span class="tag">'+esc(s.level)+'</span><h3>'+esc(s.title)+'</h3><div class="meta">'+esc(s.en)+'<br>'+s.topics.length+' chủ đề · '+nSlides(s)+' slide<br>'+esc(s.teacher)+', '+esc(s.org)+'</div><div class="prog" title="Tiến độ"><i style="width:'+pct(s)+'%"></i></div><div class="meta" style="margin-top:6px">Đã học '+pct(s)+'%</div></a>';
  });
  h+='<div class="card ghost"><span class="tag" style="color:var(--muted);background:var(--surface2)">Sắp có</span><h3>Môn học tiếp theo</h3><div class="meta">Gửi slide của môn mới, tôi sẽ thêm vào đây theo cùng cấu trúc.</div></div></div>';
  app.innerHTML=h;window.scrollTo(0,0);
}
function subject(s){
  cur.key=s.id;document.title=s.title+' · Góc học thạc sĩ';
  var h='<div class="crumb"><a href="#home">Trang chủ</a> / '+esc(s.title)+'</div><section class="hero"><h1>'+esc(s.title)+'</h1><p>'+esc(s.en)+'. Giảng viên: '+esc(s.teacher)+', '+esc(s.org)+'. Chọn một chủ đề để bắt đầu; nên học theo thứ tự vì các chủ đề sau dùng lại khái niệm của chủ đề trước.</p></section><div class="tlist">';
  s.topics.forEach(function(t){
    h+='<a class="card trow" href="#'+s.id+'-'+t.id+'"><div class="num">'+t.no+'</div><div><h3 style="margin-top:0">'+esc(t.title)+'</h3><div class="meta">'+esc(t.en)+' · '+t.sections.length+' phần · '+t.slides.length+' slide</div><p style="margin:8px 0 0;color:var(--muted)">'+esc(strip(t.summary).slice(0,170))+'…</p><div class="prog"><i style="width:'+pctT(s,t)+'%"></i></div></div></a>';
  });
  app.innerHTML=h+'</div>';window.scrollTo(0,0);
}
function itemsHtml(items){
  var o='',d=0;
  function close(){while(d>0){o+='</ul>';d--}}
  items.forEach(function(it){
    if(it.k==='li'){var lv=it.lv||0;while(d<=lv){o+='<ul>';d++}while(d>lv+1){o+='</ul>';d--}o+='<li>'+it.h+'</li>'}
    else{close();o+='<p>'+it.h+'</p>'}
  });
  close();return o;
}
function slideCard(t,sl){
  var title=sl.title||'',img='img/'+t.id+'-'+sl.n+'.webp';
  var head='<div class="sn"><span>Slide '+sl.n+'</span>'+(sl.visual?'':'<button type="button" class="btn" data-img="'+img+'" data-alt="Slide '+sl.n+'">Xem ảnh slide</button>')+'</div>'+(sl.kicker?'<div class="ki">'+sl.kicker+'</div>':'')+(title?'<h4>'+title+'</h4>':'');
  var txt=itemsHtml(sl.items);
  if(sl.visual){
    return '<article class="sl vis" id="sl-'+t.id+'-'+sl.n+'">'+head+'<img loading="lazy" src="'+img+'" alt="Slide '+sl.n+(title?': '+esc(strip(title)):'')+'"><details class="txt"><summary>Chữ trích từ slide (để tìm kiếm và sao chép)</summary><div class="in slide-raw">'+txt+'</div></details></article>';
  }
  return '<article class="sl" id="sl-'+t.id+'-'+sl.n+'">'+head+'<div class="slide-raw txt">'+txt+'</div><div class="imgbox"></div></article>';
}
function section(s,t,sec,i){
  var k=secKey(s,t,sec),a=sec.slides[0],b=sec.slides[1];
  var h='<section class="sec" id="sec-'+k+'"><header><div><h2>'+(i+1)+'. '+esc(sec.title)+'</h2><div class="rng">Tương ứng slide '+(a===b?a:a+' đến '+b)+'</div></div><button class="done-b" type="button" data-done="'+k+'" aria-pressed="'+(!!done[k])+'">'+(done[k]?'Đã học xong':'Đánh dấu đã học')+'</button></header>';
  if(sec.hieu)h+='<div class="hieu"><span class="lbl" style="margin-top:12px">Hiểu nhanh</span>'+sec.hieu+'</div>';
  if(sec.f&&sec.f.length){h+='<span class="lbl">Công thức cần nhớ</span>';sec.f.forEach(function(f){h+='<div class="fm">$$'+f[0]+'$$<div class="cap">'+f[1]+'</div></div>'})}
  if(sec.bang){h+='<div class="tw"><table><thead><tr>'+sec.bang.cols.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr></thead><tbody>'+sec.bang.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
  if(sec.y&&sec.y.length){h+='<span class="lbl">Diễn giải chi tiết</span><ol class="ys">'+sec.y.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>'}
  if(sec.vd){h+='<div class="vd"><span class="lbl">Ví dụ: '+esc(sec.vd.t)+'</span>'+sec.vd.h+'</div>'}
  if(sec.nham&&sec.nham.length){h+='<div class="nham"><span class="lbl">Lưu ý, dễ nhầm</span><ul>'+sec.nham.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>'}
  if(sec.bt&&sec.bt.length){h+='<span class="lbl">Bài tập và lời giải</span><div class="bt">'+sec.bt.map(function(b){return '<details><summary>'+b.t+'</summary><div class="in">'+b.h+'</div></details>'}).join('')+'</div>'}
  if(sec.q&&sec.q.length){h+='<span class="lbl">Tự kiểm tra</span><div class="qa">'+sec.q.map(function(q){return '<details><summary>'+q[0]+'</summary><div class="in ans">'+q[1]+'</div></details>'}).join('')+'</div>'}
  var n=b-a+1;
  h+='<details class="slides-d" id="sd-'+k+'"><summary>Nội dung gốc từ slide '+(a===b?a:a+' đến '+b)+' ('+n+' slide)</summary><div class="in" data-lazy="'+k+'"></div></details></section>';
  return h;
}
function fillSlides(s,t,sec,box){
  if(box.dataset.done)return;box.dataset.done='1';
  var h='';for(var n=sec.slides[0];n<=sec.slides[1];n++)h+=slideCard(t,t.slides[n-1]);
  box.innerHTML=h;math(box);
}
function topic(s,t,secId){
  var key=s.id+'-'+t.id;
  if(cur.key!==key){
    cur.key=key;cur.s=s;cur.t=t;document.title=t.title+' · '+s.title;
    var idx=s.topics.indexOf(t);
    var toc='<h4>Mục lục chủ đề</h4>'+t.sections.map(function(sec,i){return '<a href="#'+key+'-'+sec.id+'" data-sec="'+sec.id+'"><span class="dot"></span><span>'+(i+1)+'. '+esc(sec.title)+'</span></a>'}).join('');
    var h='<div class="crumb"><a href="#home">Trang chủ</a> / <a href="#'+s.id+'">'+esc(s.title)+'</a> / Chủ đề '+t.no+'</div><div class="tl"><nav class="toc" aria-label="Mục lục">'+toc+'</nav><div class="main">';
    h+='<div class="th"><span class="tag">Chủ đề '+t.no+'</span><h1 style="margin-top:8px">'+esc(t.title)+'</h1><div class="en">'+esc(t.en)+'</div></div>';
    h+='<details class="toc-m"><summary>Mục lục chủ đề</summary><nav class="in">'+toc+'</nav></details>';
    h+='<div class="box goals"><h3>Sau chủ đề này bạn cần làm được</h3><ol>'+t.goals.map(function(g){return '<li>'+esc(g)+'</li>'}).join('')+'</ol></div>';
    h+='<div class="box sum"><h3 style="color:var(--accent)">Bức tranh chung</h3>'+t.summary+'</div>';
    h+='<div class="toolbar"><button class="icon-btn" type="button" id="allsl">Mở tất cả nội dung slide gốc</button></div>';
    h+=t.sections.map(function(sec,i){return section(s,t,sec,i)}).join('');
    var pv=s.topics[idx-1],nx=s.topics[idx+1];
    h+='<div class="pn">'+(pv?'<a class="card" href="#'+s.id+'-'+pv.id+'"><small>Chủ đề trước</small>'+esc(pv.title)+'</a>':'<span></span>')+(nx?'<a class="card r" href="#'+s.id+'-'+nx.id+'"><small>Chủ đề tiếp theo</small>'+esc(nx.title)+'</a>':'')+'</div>';
    h+='</div></div>';
    app.innerHTML=h;math(app);paintDone();
    window.scrollTo(0,0);
  }
  if(secId){
    var sec=t.sections.filter(function(x){return x.id===secId})[0];
    var el=document.getElementById('sec-'+key+'-'+secId);
    if(el){
      if(pendingOpen===secId){var d=document.getElementById('sd-'+key+'-'+secId);if(d){d.open=true;lazyOpen(d)}pendingOpen=null}
      el.scrollIntoView({behavior:'smooth',block:'start'});
    }
  }else if(cur.key===key&&!secId){window.scrollTo(0,0)}
}
function lazyOpen(d){
  var box=d.querySelector('[data-lazy]');if(!box||!cur.s)return;
  var k=box.getAttribute('data-lazy'),sec=cur.t.sections.filter(function(x){return cur.s.id+'-'+cur.t.id+'-'+x.id===k})[0];
  if(sec)fillSlides(cur.s,cur.t,sec,box);
}
function paintDone(){
  if(!cur.t)return;
  document.querySelectorAll('.toc a[data-sec],.toc-m a[data-sec]').forEach(function(a){
    var k=cur.s.id+'-'+cur.t.id+'-'+a.getAttribute('data-sec');
    a.classList.toggle('done',!!done[k]);a.querySelector('.dot').textContent=done[k]?'✓':'';
  });
}
/* events */
app.addEventListener('toggle',function(e){var d=e.target;if(d.classList&&d.classList.contains('slides-d')&&d.open)lazyOpen(d)},true);
app.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.dataset.done){
    var k=b.dataset.done;if(done[k])delete done[k];else done[k]=1;store.set('mba-done',done);
    b.setAttribute('aria-pressed',!!done[k]);b.textContent=done[k]?'Đã học xong':'Đánh dấu đã học';paintDone();return;
  }
  if(b.dataset.img!==undefined){
    var box=b.closest('.sl').querySelector('.imgbox');
    if(box.firstChild){box.innerHTML='';b.textContent='Xem ảnh slide'}
    else{box.innerHTML='<img loading="lazy" src="'+b.dataset.img+'" alt="'+b.dataset.alt+'">';b.textContent='Ẩn ảnh slide'}
    return;
  }
  if(b.id==='allsl'){
    var ds=app.querySelectorAll('details.slides-d'),open=!b.dataset.open;
    ds.forEach(function(d){d.open=open;if(open)lazyOpen(d)});
    b.dataset.open=open?'1':'';b.textContent=open?'Thu gọn nội dung slide gốc':'Mở tất cả nội dung slide gốc';
  }
});
/* progress bar + active toc */
var barI=document.getElementById('bar-i');
function onScroll(){
  var h=document.documentElement.scrollHeight-innerHeight;barI.style.width=(h>0?Math.min(100,scrollY/h*100):0)+'%';
  if(!cur.t)return;var act=null;
  document.querySelectorAll('.sec').forEach(function(s){if(s.getBoundingClientRect().top<140)act=s.id.replace('sec-'+cur.s.id+'-'+cur.t.id+'-','')});
  document.querySelectorAll('.toc a[data-sec]').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-sec')===act)});
}
addEventListener('scroll',onScroll,{passive:true});
/* router */
function route(){
  var h=location.hash.replace('#','');
  if(!h||h==='home'){home();return}
  var p=h.split('-'),s=findSubject(p[0]);
  if(!s){home();return}
  if(p.length===1){subject(s);return}
  var t=s.topics.filter(function(x){return x.id===p[1]})[0];
  if(!t){subject(s);return}
  topic(s,t,p[2]);
}
addEventListener('hashchange',route);
/* search */
var qi=document.getElementById('q'),res=document.getElementById('res'),index=null;
function build(){
  index=[];
  SUBJ.forEach(function(s){s.topics.forEach(function(t){t.sections.forEach(function(sec){
    var parts=[sec.title,sec.hieu||'',(sec.y||[]).join(' '),sec.vd?sec.vd.h:'',(sec.nham||[]).join(' '),(sec.q||[]).map(function(x){return x[0]+' '+x[1]}).join(' '),(sec.bt||[]).map(function(x){return x.t+' '+x.h}).join(' '),(sec.f||[]).map(function(x){return x[1]}).join(' ')];
    var ex=strip(parts.join(' '));
    var sl='';for(var n=sec.slides[0];n<=sec.slides[1];n++){var c=t.slides[n-1];sl+=' '+strip((c.title||'')+' '+(c.kicker||'')+' '+c.items.map(function(i){return i.h}).join(' '))}
    var all=ex+' '+strip(sl);
    index.push({s:s,t:t,sec:sec,text:all,n:norm(all),nt:norm(sec.title)});
  })})});
}
var timer;
qi.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(doSearch,120)});
qi.addEventListener('focus',function(){if(qi.value.trim())doSearch()});
document.addEventListener('click',function(e){if(!e.target.closest('.search'))res.hidden=true});
qi.addEventListener('keydown',function(e){if(e.key==='Escape'){res.hidden=true;qi.blur()}});
function doSearch(){
  var q=qi.value.trim();if(q.length<2){res.hidden=true;return}
  if(!index)build();
  var w=norm(q).split(/\s+/).filter(Boolean);
  var hits=index.map(function(r){
    var sc=0;for(var i=0;i<w.length;i++){var p=r.n.indexOf(w[i]);if(p<0)return null;sc+=1+(r.nt.indexOf(w[i])>=0?5:0)}
    return {r:r,sc:sc,p:r.n.indexOf(w[0])};
  }).filter(Boolean).sort(function(a,b){return b.sc-a.sc}).slice(0,12);
  if(!hits.length){res.innerHTML='<div class="none">Không tìm thấy. Thử từ khóa ngắn hơn.</div>';res.hidden=false;return}
  res.innerHTML=hits.map(function(h){
    var r=h.r,start=Math.max(0,h.p-60),snip=r.text.slice(start,start+170);
    var sn=esc(snip);w.forEach(function(x){try{sn=sn.replace(new RegExp('('+esc(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')}catch(e){}});
    return '<a href="#'+r.s.id+'-'+r.t.id+'-'+r.sec.id+'" data-open="'+r.sec.id+'"><b>Chủ đề '+r.t.no+' · '+esc(r.sec.title)+'</b><small>'+(start>0?'…':'')+sn+'…</small></a>';
  }).join('');res.hidden=false;
}
res.addEventListener('click',function(e){var a=e.target.closest('a');if(a){pendingOpen=a.getAttribute('data-open');res.hidden=true;qi.blur();
  if(location.hash==a.getAttribute('href')){route()}}});
route();onScroll();
})();
