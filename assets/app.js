'use strict';

const view=document.getElementById('view');
const main=document.getElementById('main');
const nav=document.getElementById('nav');
const sidebar=document.getElementById('sidebar');
const navToggle=document.getElementById('nav-toggle');
const shade=document.getElementById('nav-shade');
const diff=['Mudah','Sedang','Sulit','Sangat sulit'];
const chapterNumber=id=>BAB.findIndex(c=>c.id===id)+1;
const two=n=>String(n).padStart(2,'0');
const course=[...BAB,...REVIEW].sort((a,b)=>(a.minggu||100)-(b.minggu||100));
const isBab=entry=>Boolean(entry.materi);
const chapterSections=[['materi','Materi'],['simulasi','Simulasi'],['spreadsheet','Rumus Sheets/Excel'],['latihan','Contoh Soal'],['rujukan','Rujukan']];
const catalogScopes=[
  ['semua','Semua',()=>true],
  ['sebelum-uts','Sebelum UTS',c=>c.minggu&&c.minggu<=8],
  ['setelah-uts','Setelah UTS',c=>c.minggu>8],
  ['tambahan','Materi tambahan',c=>!c.minggu]
];
let route='beranda', currentDist='z', cleanup=()=>{};

function loadProgress() {
  try {
    const saved=JSON.parse(localStorage.getItem('statistika-progres-v1')||'[]');
    return new Set(Array.isArray(saved)?saved.filter(id=>BAB.some(c=>c.id===id)):[]);
  } catch { return new Set(); }
}
const done=loadProgress();

function paintNav() {
  const scroll=nav.scrollTop;
  const item=(id,title,number)=>{
    const current=route===id?' aria-current="page"':'';
    return `<a class="nav-item" href="#${esc(id)}"${current}><span class="nav-number" aria-hidden="true">${number?esc(number):'<i class="nav-dot"></i>'}</span><span>${esc(title)}</span>
      ${done.has(id)?'<span class="nav-done" role="img" aria-label="Selesai"><i class="icon-check"></i></span>':''}</a>`;
  };
  const items=entries=>entries.map(c=>item(c.id,c.judul,isBab(c)?two(chapterNumber(c.id)):'')).join('');
  nav.innerHTML=item('beranda','Beranda','')+item('praktik-uas','Praktik UAS','')+item('tabel-distribusi','Tabel Distribusi','')+
    '<p class="nav-group">Minggu 1–8</p>'+items(course.filter(c=>c.minggu&&c.minggu<=8))+
    '<p class="nav-group">Minggu 9–16</p>'+items(course.filter(c=>c.minggu>8))+
    '<p class="nav-group">Materi dari deskripsi RPS</p>'+items(course.filter(c=>!c.minggu));
  nav.scrollTop=scroll;
  const active=nav.querySelector('[aria-current="page"]');
  if (active && active.offsetTop+active.offsetHeight>nav.scrollTop+nav.clientHeight)
    nav.scrollTop=active.offsetTop+active.offsetHeight-nav.clientHeight+8;
  if (active && active.offsetTop<nav.scrollTop) nav.scrollTop=Math.max(0,active.offsetTop-8);
  document.getElementById('progress-bar').max=BAB.length;
  document.getElementById('progress-bar').value=done.size;
  document.getElementById('progress-value').textContent=done.size+'/'+BAB.length;
}

function showNav(open,{restore=false}={}) {
  sidebar.toggleAttribute('data-open',open);
  navToggle.setAttribute('aria-expanded',String(open));
  navToggle.setAttribute('aria-label',open?'Tutup navigasi':'Buka navigasi');
  shade.hidden=!open;
  main.inert=open;
  if (open) (sidebar.querySelector('[aria-current="page"]')||sidebar.querySelector('.brand'))?.focus();
  if (restore) navToggle.focus();
}
navToggle.addEventListener('click',()=>showNav(!sidebar.hasAttribute('data-open')));
shade.addEventListener('click',()=>showNav(false,{restore:true}));
sidebar.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if (link && sidebar.hasAttribute('data-open') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)
    showNav(false,{restore:link.hash===location.hash});
});
window.addEventListener('resize',()=>{
  if (window.innerWidth>860 && sidebar.hasAttribute('data-open')) showNav(false);
});
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && sidebar.hasAttribute('data-open')) showNav(false,{restore:true});
});

function label(c) {
  if (!isBab(c)) return 'Minggu '+c.minggu+' · Tinjauan';
  return 'Bab '+two(chapterNumber(c.id))+' · '+(c.minggu?'Minggu '+c.minggu:'Tambahan RPS');
}
function sources(refs) {
  return `<ul class="sources">${refs.map(([id,scope])=>{
    const [name,note,url]=RUJUKAN[id];
    return `<li>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`:esc(name)}
      <small>${scope?' · '+esc(scope):''} · ${esc(note)}</small></li>`;
  }).join('')}</ul>`;
}
function heading(kicker,title,desc) {
  return `<header class="page-heading"><h1>${esc(title)}</h1><p class="page-meta">${esc(kicker)}</p><p>${esc(desc)}</p></header>`;
}

function home() {
  const next=BAB.find(c=>!done.has(c.id))||BAB[0];
  view.innerHTML=`<div class="wrap home-wrap">
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <h1 id="home-title">Dasar-Dasar<br><em>Statistika</em></h1>
        <p>Pelajari statistika untuk ekonomi dan bisnis lewat penjelasan sederhana, simulasi, dan soal dengan pembahasan.</p>
        <div class="hero-actions"><a class="button button-bright" href="#${esc(next.id)}">${done.size && done.size<BAB.length?'Lanjutkan belajar':'Mulai belajar'} <i class="icon-arrow" aria-hidden="true"></i></a>
        <a class="button hero-secondary" href="#praktik-uas">Praktik UAS</a></div>
        <div class="hero-links"><a class="hero-catalog" href="#beranda/daftar-bab">Jelajahi daftar bab <i class="icon-arrow" aria-hidden="true"></i></a>
          <a class="hero-catalog" href="#tabel-distribusi">Tabel Distribusi <i class="icon-arrow" aria-hidden="true"></i></a></div>
      </div>
      <div id="home-lab"></div>
    </section>
    <section class="home-section jump-target" aria-labelledby="catalog-title" id="daftar-bab" tabindex="-1">
      <header class="sectionhead"><div><h2 id="catalog-title">Daftar Bab</h2><p>${BAB.length} bab · ${BAB.reduce((a,c)=>a+c.latihan.length,0)} contoh soal · tinjauan UTS dan UAS</p></div>
        <a href="#praktik-uas">Panduan UAS Paket 21 dan 33 <i class="icon-arrow" aria-hidden="true"></i></a></header>
      <div class="catalog-tools"><div class="catalog-filters" role="group" aria-label="Kelompok bab">${catalogScopes.map(([id,title])=>
        `<button type="button" data-scope="${id}" aria-pressed="${id==='semua'}">${title}</button>`).join('')}</div>
        <input type="search" class="search" id="search" placeholder="Cari bab atau topik…" aria-label="Cari bab atau topik"></div>
      <p id="catalog-status" class="visually-hidden" role="status"></p>
      <div class="catalog"></div><p class="empty" aria-live="polite" hidden>Topik tidak ditemukan. Coba judul bab atau istilah lain.</p>
    </section></div>`;
  const stopLab=mountLab(view.querySelector('#home-lab'),'normal',{home:true});
  const catalog=view.querySelector('.catalog'), search=view.querySelector('#search');
  const controls=[...view.querySelectorAll('[data-scope]')];
  let scope=catalogScopes[0];
  function filter() {
    const query=search.value.toLocaleLowerCase('id').trim().split(/\s+/);
    const matching=course.filter(scope[2]).filter(c=>{
      const text=[c.judul,c.ringkas,label(c),...(c.materi||[]).map(t=>t.judul)].join(' ').toLocaleLowerCase('id');
      return query.every(word=>text.includes(word));
    });
    catalog.innerHTML=matching.map(c=>`<a class="chapter-card" href="#${esc(c.id)}">
      <span class="chapter-index" aria-hidden="true">${isBab(c)?two(chapterNumber(c.id)):esc(c.id.toUpperCase())}</span>
      <span class="chapter-entry"><small>${esc(c.minggu?'Minggu '+c.minggu:'Tambahan RPS')}</small>
      <strong>${esc(c.judul)}</strong><span class="card-summary">${esc(c.ringkas)}</span></span>
      ${done.has(c.id)?'<span class="card-complete" role="img" aria-label="Selesai"><i class="icon-check" aria-hidden="true"></i></span>':'<i class="icon-arrow" aria-hidden="true"></i>'}</a>`).join('');
    view.querySelector('.empty').hidden=Boolean(matching.length);
    view.querySelector('#catalog-status').textContent=matching.length+' hasil';
  }
  search.addEventListener('input',filter);
  for (const control of controls) {
    control.addEventListener('click',()=>{
      scope=catalogScopes.find(([id])=>id===control.dataset.scope);
      for (const button of controls) button.setAttribute('aria-pressed',String(button===control));
      filter();
    });
  }
  filter();
  return stopLab;
}

const wordPath=document.querySelector('meta[name="rumus-word"]')?.content || './assets/Rumus-Statistika-OMML.docx';

function formula(latex,display=false) {
  const markup=RUMUS_MATHML[latex];
  if (!markup) return esc(latex);
  const mode=display?'block':'inline';
  return markup.replace(/display="(?:block|inline)"/,`display="${mode}"`);
}
function notationList(entries) {
  if (!entries?.length) return '';
  return `<ul class="notation-list" aria-label="Keterangan notasi">${entries.map(([term,meaning])=>
    `<li><strong class="notation-symbol">${term.startsWith('!')?esc(term.slice(1)):formula(term)}</strong><span class="notation-separator" aria-hidden="true"> — </span>${esc(meaning)}</li>`).join('')}</ul>`;
}
function annotatedFormula(latex,chapterId) {
  return `<div class="equation-card"><div class="formula">${formula(latex,true)}</div>${notationList(NOTASI_RUMUS[chapterId]?.[latex])}</div>`;
}
function mathProse(text,chapterId) {
  return text.split(/(\$[^$\n]+\$[.,;]?)/).map((piece,i)=>{
    if (!(i%2)) {
      const phrase=piece.trim().replace(/^[,;]\s*/,'');
      return phrase && !/^(dan|atau|yaitu|adalah|sebesar)$/.test(phrase)?`<span class="step-prose">${esc(phrase)}</span>`:'';
    }
    const latex=piece.slice(1,piece.lastIndexOf('$'));
    return annotatedFormula(latex,chapterId);
  }).join('');
}
function downloadWord() {
  return `<a class="word-download" href="${esc(wordPath)}" download="Rumus-Statistika-OMML.docx"><i class="icon-download" aria-hidden="true"></i> Unduh rumus Word (OMML)</a>`;
}

function exercise(s,index,chapterId) {
  return `<details class="exercise"><summary><span class="difficulty difficulty-${index}">${diff[index]}</span><span>${esc(s.judul)}</span><i class="icon-chevron" aria-hidden="true"></i></summary>
    <p>${esc(s.tanya)}</p><details class="solution"><summary>Lihat pembahasan</summary><ol class="solution-steps">
    ${s.langkah.map(line=>`<li>${mathProse(line,chapterId)}</li>`).join('')}</ol></details></details>`;
}

function lesson(c,mode) {
  return c.materi.map(t=>`<article class="lesson-item"><h3>${esc(t.judul)}</h3>
    <p>${esc(t[mode])}</p>
    ${mode==='teori'&&t.rumus?`<div class="formula-list">${t.rumus.split('\n').filter(Boolean)
      .map(line=>annotatedFormula(line,c.id)).join('')}</div>`:''}
    ${mode==='teori'&&t.excel?`<div class="excel-formula">${t.excel.split(' · ').map(line=>`<code>${esc(line)}</code>`).join('')}</div>`:''}
    </article>`).join('');
}

function chapter(c) {
  const index=course.indexOf(c);
  const prev=course[index-1],next=course[index+1];
  const dist={normal:'z','uji-z':'z','uji-t':'t','chi-kuadrat':'chi',regresi:'t'}[c.id];
  view.innerHTML=`<div class="wrap chapter-wrap"><div class="chapter-opening">${heading(label(c),c.judul,c.ringkas)}</div>
    <nav class="chapter-jumps" aria-label="Bagian bab">${chapterSections.map(([id,title])=>
      `<a href="#${esc(c.id)}/${id}" data-chapter-section="${id}">${title}</a>`).join('')}</nav>
    <div class="chapter-layout">
      <section class="panel lesson-panel jump-target" id="materi" tabindex="-1" aria-label="Penjelasan materi">
        <div class="lesson-toolbar"><div class="tabs" role="tablist" aria-label="Versi penjelasan">
          <button type="button" role="tab" id="tab-teori" data-mode="teori" aria-selected="true" aria-controls="lesson">Teori</button>
          <button type="button" role="tab" id="tab-bayi" data-mode="bayi" aria-selected="false" aria-controls="lesson" tabindex="-1">Bahasa Bayi</button>
        </div><div class="lesson-links">${dist?`<a class="inline-link" href="#tabel-distribusi/${dist}">${esc(DISTRIBUSI_MATERI[dist].singkat)}</a>`:''}${downloadWord()}</div></div>
        <div id="lesson" role="tabpanel" tabindex="0" aria-labelledby="tab-teori">${lesson(c,'teori')}</div>
      </section>
      <div class="jump-target" id="simulasi" tabindex="-1" aria-label="Simulasi bab"><div id="chapter-lab"></div></div>
      <section class="panel jump-target" id="spreadsheet" tabindex="-1" aria-labelledby="spreadsheet-title">
        <h2 id="spreadsheet-title">Rumus Google Sheets dan Excel</h2><div id="chapter-worksheet"></div>
      </section>
      <section class="panel jump-target" id="latihan" tabindex="-1" aria-labelledby="exercise-title"><h2 id="exercise-title">Contoh Soal</h2>
        ${c.latihan.map((s,i)=>exercise(s,i,c.id)).join('')}
      </section>
      <section class="panel jump-target" id="rujukan" tabindex="-1" aria-labelledby="sources-title"><h2 id="sources-title">Rujukan Bab</h2>${sources(c.sumber)}</section>
      <footer class="chapter-footer">
        <div>${prev?`<a class="button button-plain" href="#${esc(prev.id)}"><i class="icon-arrow icon-back" aria-hidden="true"></i>Sebelumnya</a>`:'<a class="button button-plain" href="#beranda"><i class="icon-arrow icon-back" aria-hidden="true"></i>Beranda</a>'}
          ${next?`<a class="button button-plain" href="#${esc(next.id)}">Selanjutnya<i class="icon-arrow" aria-hidden="true"></i></a>`:''}</div>
        <button class="button complete" type="button" aria-pressed="${done.has(c.id)}"></button>
      </footer>
    </div></div>`;
  const buttons=[...view.querySelectorAll('[role="tab"]')], panel=view.querySelector('#lesson');
  function tab(active,focus=false) {
    for (const button of buttons) {
      button.setAttribute('aria-selected',String(button===active));
      button.tabIndex=button===active?0:-1;
    }
    panel.setAttribute('aria-labelledby',active.id);
    panel.innerHTML=lesson(c,active.dataset.mode);
    if (focus) active.focus();
  }
  for (const [i,button] of buttons.entries()) {
    button.addEventListener('click',()=>tab(button));
    button.addEventListener('keydown',event=>{
      const keys=['ArrowLeft','ArrowRight','Home','End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      tab(buttons[event.key==='Home'?0:event.key==='End'?1:1-i],true);
    });
  }
  const complete=view.querySelector('.complete');
  const showComplete=()=>{
    complete.textContent=done.has(c.id)?'Bab selesai':'Tandai selesai';
    complete.setAttribute('aria-pressed',String(done.has(c.id)));
  };
  showComplete();
  complete.addEventListener('click',()=>{
    if (done.has(c.id)) done.delete(c.id); else done.add(c.id);
    try { localStorage.setItem('statistika-progres-v1',JSON.stringify([...done])); } catch {}
    showComplete(); paintNav();
  });
  mountWorksheet(view.querySelector('#chapter-worksheet'),{chapterId:c.id});
  const stopLab=mountLab(view.querySelector('#chapter-lab'),c.id);
  const stopSections=watchChapterSections();
  return ()=>{stopSections();stopLab();};
}

function watchChapterSections() {
  const bar=view.querySelector('.chapter-jumps');
  const links=[...bar.querySelectorAll('[data-chapter-section]')];
  const sections=chapterSections.map(([id])=>document.getElementById(id));
  let current=-1;
  let frame=0;
  function update() {
    frame=0;
    const threshold=bar.getBoundingClientRect().bottom+35;
    const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
    let i=0;
    while (i+1<sections.length && sections[i+1].getBoundingClientRect().top<=threshold) i++;
    if (atEnd) i=sections.length-1;
    if (i===current) return;
    links[current]?.removeAttribute('aria-current');
    links[i]?.setAttribute('aria-current','location');
    const active=links[i];
    if (active && (active.offsetLeft<bar.scrollLeft || active.offsetLeft+active.offsetWidth>bar.scrollLeft+bar.clientWidth))
      bar.scrollLeft=Math.max(0,active.offsetLeft-8);
    current=i;
  }
  function schedule() { if (!frame) frame=requestAnimationFrame(update); }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  schedule();
  return ()=>{
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
  };
}
function examPracticeLink() {
  return `<aside class="study-cta" aria-label="Panduan praktik UAS"><div><p class="study-cta-title">Praktik UAS Paket 21 dan 33</p>
    <p>Ikuti tujuh langkah latihan dengan rumus per sel untuk Google Sheets dan Excel.</p></div>
    <a class="button" href="#praktik-uas">Buka panduan <i class="icon-arrow" aria-hidden="true"></i></a></aside>`;
}
function review(c) {
  view.innerHTML=`<div class="wrap">${heading(label(c),c.judul,c.ringkas)}
    ${c.id==='uas'?examPracticeLink():''}
    <section class="panel"><h2>Latihan Tinjauan</h2>
      ${c.kelompok.map((b,i)=>`<article class="exam-item"><h3><a class="inline-link" href="#${esc(b.id)}">${esc(b.judul)}</a></h3>
        ${exercise(b.latihan[i%4],i%4,b.id)}</article>`).join('')}
    </section>
    <footer class="chapter-footer review-footer"><a class="button button-plain" href="#beranda"><i class="icon-arrow icon-back" aria-hidden="true"></i>Beranda</a>
      ${course[course.indexOf(c)+1]?`<a class="button button-plain" href="#${esc(course[course.indexOf(c)+1].id)}">Selanjutnya<i class="icon-arrow" aria-hidden="true"></i></a>`:''}</footer></div>`;
}

function practice() {
  view.innerHTML=`<div class="wrap practice-wrap"><div class="chapter-opening">${heading('Paket 21 dan 33','Praktik UAS',
    'Pilih paket dan aplikasi untuk mengikuti tujuh langkah, dari penentuan ukuran sampel sampai ramalan UMK 2027.')}</div>
    <div class="chapter-layout"><section class="panel practice-panel" aria-label="Rumus per langkah">
      <div id="uas-worksheet"></div></section>
      <section class="panel"><details class="worksheet-references"><summary>Rujukan fungsi</summary><ul class="sources">
        ${SHEET_FORMULA_SOURCES.map(([title,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></li>`).join('')}
      </ul></details></section>
      <footer class="chapter-footer"><a class="button button-plain" href="#uas"><i class="icon-arrow icon-back" aria-hidden="true"></i>Persiapan UAS</a></footer>
    </div></div>`;
  mountWorksheet(view.querySelector('#uas-worksheet'));
}

function references() {
  view.innerHTML=`<div class="wrap">${heading('Peta materi','Referensi dan Cakupan RPS',
    'Materi mengikuti RPS Statistika EKU60004, Universitas Brawijaya. Regresi, korelasi, dan khi-kuadrat dibahas pada dua bab khusus karena tercantum dalam deskripsi singkat mata kuliah.')}
    <div class="chapter-layout">
      <section class="panel"><h2>Peta Minggu Perkuliahan</h2>
      <div class="table-scroll"><table class="coverage">
        <thead><tr><th scope="col">Minggu</th><th scope="col">Bab atau Tinjauan</th><th scope="col">Cakupan</th></tr></thead>
        <tbody>${course.map(c=>`<tr><td>${c.minggu||'Deskripsi'}</td><td><a class="inline-link" href="#${esc(c.id)}">${esc(c.judul)}</a>
        </td><td>${esc(c.materi?c.materi.map(t=>t.judul).join(' · '):c.ringkas)}</td></tr>`).join('')}</tbody>
      </table></div></section>
      <section class="panel"><h2>Daftar Referensi</h2>${sources(Object.keys(RUJUKAN).map(id=>[id,'' ]))}<p>${downloadWord()}</p></section>
    </div></div>`;
}

function render({focus=false}={}) {
  let raw='';
  try { raw=decodeURIComponent(location.hash.slice(1)); } catch {}
  if (raw==='main') {
    main.focus({preventScroll:true});
    return;
  }
  const [page,section,subsection]=raw.split('/');
  const c=course.find(entry=>entry.id===page);
  const pageTitles={'referensi':'Referensi','praktik-uas':'Praktik UAS','tabel-distribusi':'Tabel Distribusi'};
  const nextRoute=c?.id||(Object.hasOwn(pageTitles,page)?page:'beranda');
  const dist=nextRoute==='tabel-distribusi'&&Object.hasOwn(DISTRIBUSI_MATERI,section)?section:'';
  const distTarget=dist?distribusiTarget(subsection):'';
  const chapterTarget=(c&&isBab(c)&&chapterSections.some(([id])=>id===section)) ||
    (nextRoute==='beranda'&&section==='daftar-bab') ? section : '';
  const targetId=chapterTarget||distTarget;
  if (focus && route===nextRoute && targetId && (!dist || dist===currentDist)) {
    goToSection(targetId);
    return;
  }
  cleanup(); cleanup=()=>{};
  route=nextRoute;
  const title=c?.judul||pageTitles[route]||'Beranda';
  document.getElementById('crumb').textContent=title;
  document.title=route==='beranda'?'Dasar-Dasar Statistika':title+' | Statistika Dasar';
  if (c) {
    if (isBab(c)) cleanup=chapter(c);
    else review(c);
  } else if (route==='referensi') references();
  else if (route==='praktik-uas') practice();
  else if (route==='tabel-distribusi') {
    currentDist=dist||'z';
    cleanup=renderDistribusi(currentDist);
  }
  else cleanup=home();
  paintNav();
  if (sidebar.hasAttribute('data-open')) showNav(false);
  if (targetId) {
    goToSection(targetId);
    return;
  }
  window.scrollTo(0,0);
  if (focus) {
    const h=view.querySelector('h1');
    h.tabIndex=-1;
    h.focus({preventScroll:true});
  }
}
function goToSection(id) {
  const target=document.getElementById(id);
  target?.scrollIntoView({block:'start'});
  target?.focus({preventScroll:true});
}
main.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if (!link || link.hash!==location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const [page,section,subsection]=link.hash.slice(1).split('/');
  const id=page==='tabel-distribusi'&&section?distribusiTarget(subsection):section;
  if (id && document.getElementById(id)) {
    event.preventDefault();
    goToSection(id);
  }
});
new ResizeObserver(()=>{
  for (const el of view.querySelectorAll('.formula,.lab-equation,.table-scroll')) {
    if (el.clientWidth && el.scrollWidth>el.clientWidth+1) {
      el.tabIndex=0;
      el.setAttribute('role','region');
      el.setAttribute('aria-label',el.classList.contains('table-scroll')?'Tabel dapat digulir':'Persamaan dapat digulir');
    } else {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
    }
  }
}).observe(view);
window.addEventListener('hashchange',()=>render({focus:true}));
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  main.focus({preventScroll:true});
});
render();
