'use strict';

const distribusiDF=[...urutRentang(1,40),50,60,80,100,120,200];
const distribusiPeluang={
  t:[0.25,0.20,0.15,0.10,0.05,0.025,0.02,0.01,0.005,0.001],
  chi:[0.999,0.995,0.99,0.975,0.95,0.90,0.50,0.10,0.05,0.025,0.01,0.005,0.001],
  f:[0.25,0.10,0.05,0.025,0.01,0.005,0.001]
};
const distribusiBlokF=[...urutRentang(0,3).map(i=>urutRentang(1+10*i,10+10*i)),distribusiDF.slice(40)];

function distribusiNormal(z) {
  const ekor=gammaEkor(0.5,z*z/2)/2;
  return z<0?ekor:1-ekor;
}

function distribusiKritis(id,p,df,df2,ekor='kanan') {
  if (id==='t') {
    if (p===0.5) return 0;
    if (df===Infinity) return invers(distribusiNormal,1-p);
    const cdf=x=>Math.abs(x)<1
      ? 0.5+Math.sign(x)*0.5*betaReguler(x*x/(df+x*x),0.5,df/2)
      : cdfT(x,df);
    return invers(cdf,1-p);
  }
  if (id==='chi') return invers(x=>1-ekorChi(x,df),1-p,0,df+10*Math.sqrt(2*df)+20);
  if (ekor==='kiri') return 1/distribusiKritis('f',p,df2,df);
  const cdf=x=>{
    const pembilang=df*x, total=df2+pembilang;
    return pembilang<df2
      ? betaReguler(pembilang/total,df/2,df2/2)
      : 1-betaReguler(df2/total,df2/2,df/2);
  };
  return invers(cdf,1-p,0,16);
}

function distribusiAngka(x,desimal) {
  return x.toFixed(desimal).replace('.',',').replace('-','−');
}

function distribusiKritisTeks(x) {
  return distribusiAngka(x,Math.abs(x)>=0.01 || x===0?3:8);
}

function distribusiContoh([level,title,tanya,langkah],i,chapterId) {
  return `<details class="exercise"><summary><span class="difficulty difficulty-${Math.max(0,i-1)}">${esc(level)}</span>
    <span>${esc(title)}</span><i class="icon-chevron" aria-hidden="true"></i></summary><p>${esc(tanya)}</p>
    <details class="solution"><summary>Lihat langkah penyelesaian</summary><ol class="solution-steps">
    ${langkah.map(([prose,latex])=>`<li><span class="step-prose">${esc(prose)}</span>${latex?annotatedFormula(latex,chapterId):''}</li>`).join('')}
    </ol></details></details>`;
}

function distribusiTarget(subsection) {
  return subsection==='cara-baca'?'dist-guide-title':subsection==='contoh'?'dist-ex-title':'dist-title';
}

function renderDistribusi(id) {
  const data=DISTRIBUSI_MATERI[id];
  const noteId='tabel-'+id;
  view.innerHTML=`<div class="wrap distribusi-wrap"><div class="chapter-opening">${heading('Rujukan belajar',
    'Tabel Distribusi','Baca peluang dan nilai kritis untuk empat distribusi. Setiap tabel dilengkapi lima contoh dengan langkah penyelesaian.')}</div>
    <nav class="chapter-jumps" aria-label="Pilih tabel distribusi">
      ${Object.entries(DISTRIBUSI_MATERI).map(([key,tabel])=>`<a href="#tabel-distribusi/${key}"${key===id?' aria-current="location"':''}>${esc(tabel.singkat)}</a>`).join('')}
    </nav>
    <div class="chapter-layout">
      <section class="panel distribusi-panel" aria-labelledby="dist-title">
        <h2 id="dist-title" class="jump-target" tabindex="-1">${esc(data.nama)}</h2><p class="dist-intro">${esc(data.pengantar)}</p>
        <nav class="dist-links" aria-label="Panduan dan latihan ${esc(data.singkat)}">
          <a class="inline-link" href="#tabel-distribusi/${id}/cara-baca">Cara membaca</a>
          <a class="inline-link" href="#tabel-distribusi/${id}/contoh">Contoh soal</a>
        </nav>
        <div id="dist-table-tools"></div>
      </section>
      <section class="panel distribusi-panel" aria-labelledby="dist-guide-title">
        <h2 id="dist-guide-title" class="jump-target" tabindex="-1">Cara membaca ${esc(data.singkat.replace('Tabel','tabel'))}</h2>
        <ol class="dist-guide">${data.baca.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>
        <p class="dist-note">${esc(data.catatan)}</p>
        <div class="formula-list">${data.rumus.map(([latex])=>annotatedFormula(latex,noteId)).join('')}</div>
      </section>
      <section class="panel distribusi-panel" aria-labelledby="dist-ex-title">
        <h2 id="dist-ex-title" class="jump-target" tabindex="-1">Contoh soal ${esc(data.singkat.replace('Tabel','tabel'))}</h2>
        ${data.contoh.map((example,i)=>distribusiContoh(example,i,noteId)).join('')}
      </section>
      <section class="panel"><h2>Rujukan dan dokumen rumus</h2>
        <ul class="sources">${data.sumber.map(([title,url])=>`<li>
          <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></li>`).join('')}</ul>
        <p>${downloadWord()}</p>
      </section>
    </div></div>`;
  return mountDistribusi(view.querySelector('#dist-table-tools'),id);
}

function distribusiTabel(caption,corner,headers,rows,match) {
  return `<table class="dist-grid"><caption>${esc(caption)}</caption>
    <thead><tr><th scope="col">${esc(corner)}</th>
    ${headers.map(header=>`<th scope="col">${esc(header)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label,values],r)=>`<tr><th scope="row">${esc(label)}</th>${values.map((value,c)=>
      `<td${r===match?.row && c===match?.col?' data-match':''}>${esc(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function mountDistribusi(root,id) {
  const normal=id==='z', f=id==='f';
  const input=(name,label,value,list='')=>`<label>${esc(label)}<input name="${name}" inputmode="decimal" required value="${value}"${list?' list="'+list+'"':''}></label>`;
  const dfLabel=f?'ν₁ pembilang':'Derajat kebebasan (ν)';
  const pLabel=f?'Peluang pada ekor pilihan (p)':'Peluang ekor kanan (p)';
  root.innerHTML=`<div class="dist-find" role="group" aria-label="Pencarian nilai distribusi">
    ${normal?input('z','Skor Z','1,23'):`${input('df',dfLabel,f?'4':id==='chi'?'6':'10')}
      ${f?input('df2','ν₂ penyebut','12'):''}
      ${f?'<label>Ekor<select name="ekor"><option value="kanan">Kanan</option><option value="kiri">Kiri</option></select></label>':''}
      ${input('p',pLabel,'0,05','dist-p-options')}
      <datalist id="dist-p-options">${distribusiPeluang[id].map(p=>`<option value="${angka(p)}"></option>`).join('')}</datalist>`}
    <button class="button" type="button" id="dist-lookup">${normal?'Cari peluang':'Cari nilai kritis'}</button>
    </div>
    <p class="dist-result" role="status"></p>
    <div class="dist-browse">
    ${normal?'<label>Tanda skor Z<select id="dist-grid-range"><option value="0">Positif dan nol</option><option value="1">Negatif dan nol</option></select></label>':
      f?`<label>Blok kolom ν₁<select id="dist-grid-range">${distribusiBlokF.map((group,i)=>
        `<option value="${i}">${i===4?'50, 60, 80, 100, 120, 200':group[0]+'–'+group.at(-1)}</option>`).join('')}</select></label>`:''}
    <button type="button" class="button button-plain" id="dist-show-cell" hidden>Lihat sel yang ditandai</button>
    </div>
    <p class="dist-limit">${normal?'Skor tabel berjarak 0,01 dari −4,09 sampai 4,09. Pencarian menerima skor −8 sampai 8.':
      'Pencarian menerima derajat kebebasan 1–10.000'+(id==='t'?' (termasuk pecahan).':' (bilangan bulat).')+' Peluang p antara 0,001 dan 0,999. Masukkan desimal atau persentase, misalnya 0,05 atau 5%.'}</p>
    <div class="dist-grid-scroll" role="region" aria-label="Tabel nilai distribusi, dapat digulir" tabindex="0"></div>`;
  const controls=root.querySelector('.dist-find');
  const fields=Object.fromEntries([...controls.querySelectorAll('input,select')].map(field=>[field.name,field]));
  const search=root.querySelector('#dist-lookup');
  const result=root.querySelector('.dist-result');
  const range=root.querySelector('#dist-grid-range');
  const scroll=root.querySelector('.dist-grid-scroll');
  const jump=root.querySelector('#dist-show-cell');
  const exactLabel=x=>x.toLocaleString('id-ID',{maximumSignificantDigits:15});
  let lookup, error='', frame=null;
  let gridKey='', grid, rendered='';
  function read(name) {
    let raw=fields[name].value.trim().replace('−','-').replace(',','.');
    const percent=name==='p' && raw.endsWith('%');
    if (percent) raw=raw.slice(0,-1).trimEnd();
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)?Number(raw)/(percent?100:1):NaN;
  }

  function table() {
    let caption, corner, headers, makeRows, match;
    if (normal) {
      const negatif=range.value==='1';
      const sign=negatif?-1:1;
      caption='Peluang kumulatif kiri Φ(z) · z '+(negatif?'negatif':'positif');
      corner='Baris z';
      headers=urutRentang(0,9).map(c=>distribusiAngka(c/100,2));
      makeRows=()=>urutRentang(0,40).map(r=>[(negatif?'−':'')+distribusiAngka(r/10,1),
        urutRentang(0,9).map(c=>distribusiAngka(distribusiNormal(sign*(10*r+c)/100),5))]);
      const hundred=Math.abs(lookup.z)*100, cell=Math.round(hundred);
      if (Math.abs(hundred-cell)<1e-8 && cell<=409 && (cell===0 || (lookup.z<0)===negatif))
        match={row:Math.floor(cell/10),col:cell%10};
    } else if (f) {
      const cols=distribusiBlokF[Number(range.value)];
      caption='Nilai kritis F · ekor '+lookup.ekor+' · p = '+exactLabel(lookup.p);
      corner='ν₂ baris / ν₁ kolom';
      headers=cols.map(String);
      makeRows=()=>distribusiDF.map(df2=>[String(df2),cols.map(df=>distribusiKritisTeks(distribusiKritis(id,lookup.p,df,df2,lookup.ekor)))]);
      match={row:distribusiDF.indexOf(lookup.df2),col:cols.indexOf(lookup.df)};
    } else {
      const probs=distribusiPeluang[id];
      const dfs=id==='t'?[...distribusiDF,Infinity]:distribusiDF;
      caption='Nilai kritis '+(id==='t'?'t':'χ²')+' · p adalah peluang ekor kanan';
      corner='ν / p kanan';
      headers=probs.map(p=>angka(p));
      makeRows=()=>dfs.map(df=>[df===Infinity?'∞':String(df),probs.map(p=>distribusiKritisTeks(distribusiKritis(id,p,df)))]);
      match={row:dfs.indexOf(lookup.df),col:probs.findIndex(p=>Math.abs(p-lookup.p)<1e-12)};
    }
    const key=f?`${range.value}|${lookup.ekor}|${lookup.p}`:caption;
    if (key!==gridKey) {
      grid=makeRows();
      gridKey=key;
    }
    const marked=Boolean(!error && match && match.row>=0 && match.col>=0);
    const displayKey=marked?`${key}|${match.row}:${match.col}`:`${key}|`;
    if (rendered!==displayKey) {
      scroll.innerHTML=distribusiTabel(caption,corner,headers,grid,marked?match:null);
      rendered=displayKey;
    }
    jump.hidden=!marked;
    return marked;
  }

  function answer() {
    const marked=table();
    let message=error;
    if (error) {
      result.dataset.error='';
      if (result.textContent!==message) result.textContent=message;
      return;
    }
    delete result.dataset.error;
    if (normal) {
      const left=distribusiNormal(lookup.z), right=distribusiNormal(-lookup.z);
      message='z = '+exactLabel(lookup.z)+' · Peluang kiri ≈ '+distribusiAngka(left,8)+
        ' · Peluang kanan ≈ '+distribusiAngka(right,8)+
        (left<0.000000005 || right<0.000000005?' (ekor kecil ≈ '+Math.min(left,right).toExponential(3).replace('.',',')+')':'');
    } else {
      const {df,df2,p,ekor}=lookup;
      const x=distribusiKritis(id,p,df,df2,ekor);
      message=(f?'ν₁ = '+exactLabel(df)+' · ν₂ = '+exactLabel(df2):'ν = '+exactLabel(df))+
        ' · p '+ekor+' = '+exactLabel(p)+' · Nilai kritis ≈ '+distribusiAngka(x,Math.abs(x)>=0.01?6:8);
    }
    if (!marked) message+=' · Tidak ada sel yang cocok pada tabel yang sedang ditampilkan.';
    if (result.textContent!==message) result.textContent=message;
  }

  function check(name,valid,message) {
    const field=fields[name];
    if (valid) field.removeAttribute('aria-invalid');
    else {
      field.setAttribute('aria-invalid','true');
      if (!error) error=message;
    }
    return valid;
  }

  function update(reveal=false) {
    if (frame!==null) cancelAnimationFrame(frame);
    frame=null;
    error='';
    if (normal) {
      const z=read('z');
      if (check('z',z>=-8 && z<=8,'Masukkan skor Z dari −8 sampai 8.')) {
        lookup={z};
        range.value=z<0?'1':'0';
      }
    } else {
      const df=read('df'), df2=f?read('df2'):undefined, p=read('p');
      const validDf=x=>x>=1 && x<=10000 && (id==='t'||Number.isInteger(x));
      const dfHint=id==='t'?' dari 1 sampai 10.000.':' berupa bilangan bulat dari 1 sampai 10.000.';
      check('df',validDf(df),'Masukkan '+dfLabel.toLowerCase()+dfHint);
      if (f) check('df2',validDf(df2),'Masukkan ν₂ penyebut'+dfHint);
      check('p',p>=0.001 && p<=0.999,'Masukkan peluang antara 0,001 dan 0,999, misalnya 0,05 atau 5%.');
      if (!error) {
        if (f && (reveal || df!==lookup?.df)) {
          const block=distribusiBlokF.findIndex(group=>group.includes(df));
          if (block>=0) range.value=String(block);
        }
        lookup={df,df2,p,ekor:f?fields.ekor.value:'kanan'};
      }
    }
    answer();
  }

  function schedule() {
    if (frame===null) frame=requestAnimationFrame(()=>update());
  }

  controls.addEventListener('input',schedule);
  controls.addEventListener('change',()=>update());
  controls.addEventListener('keydown',event=>{
    if (event.key==='Enter' && event.target.tagName==='INPUT' && !event.isComposing) schedule();
  });
  search.addEventListener('click',()=>update(true));
  range?.addEventListener('change',answer);
  jump.addEventListener('click',()=>{
    const cell=scroll.querySelector('[data-match]');
    if (!cell) return;
    cell.tabIndex=-1;
    cell.scrollIntoView({block:'center',inline:'nearest'});
    cell.focus({preventScroll:true});
  });
  update();
  return ()=>{ if (frame!==null) cancelAnimationFrame(frame); };
}
