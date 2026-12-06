'use strict';

const esc = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const slider = (id,label,min,max,step,value) => ({id,label,min,max,step,value,type:'range'});
const number = (id,label,value,min,max,step='any') => ({id,label,value,min,max,step,type:'number'});
const field = (id,label,value,help='') => ({id,label,value,help,type:'text'});
const select = (id,label,options) => ({id,label,options,type:'select'});
const need = (condition,message) => { if (!condition) throw new Error(message); };

function daftar(value,min=2) {
  const parts = value.trim().split(value.includes(';') ? /\s*;\s*/ : /[\s,]+/);
  const data = parts.map(part => Number(value.includes(';') ? part.replace(',','.') : part));
  need(parts.every(Boolean) && data.length>=min && data.length<=150 && data.every(x=>Number.isFinite(x) && Math.abs(x)<=1e8),
    'Masukkan '+min+'–150 angka antara −100 juta dan 100 juta. Pisahkan dengan koma atau titik koma.');
  return data;
}
const format = values => values.map(v=>typeof v==='number' ? angka(v,5) : v);
const tabel = (judul,kolom,baris) => ({judul,kolom,baris:baris.map(format)});
const series = (points,kind='line',color='#2c7756',label='',style={}) => ({points,kind,color,label,...style});
const kurva = (awal,akhir,fn) => Array.from({length:181},(_,i)=>{
  const x=awal+(akhir-awal)*i/180;
  return [x,fn(x)];
});
const dots = (data,y=0.25) => data.map((v,i,a)=>[v,y+(a.slice(0,i).filter(x=>x===v).length)*0.11]);
const dataDefault = '12, 14, 15, 15, 15, 16, 18, 19, 20, 20, 21, 25, 28, 30, 33, 35';
const optionsTail = [['dua','Dua sisi'],['kanan','Sisi kanan'],['kiri','Sisi kiri']];
const optionsAlpha = [['0.05','5%'],['0.01','1%'],['0.10','10%']];
const pairedFields = () => [field('x','Sebelum','19, 22, 23, 21, 19, 21'),field('y','Sesudah','20, 25, 24, 23, 21, 24')];
const simple = (judul,petunjuk,fields,calc) => ({judul,petunjuk,fields:()=>fields,calc});
const withModes = (judul,petunjuk,modes,shared,fields,calc) => ({judul,petunjuk,modes,shared,fields,calc});
function mathNum(value) {
  if (Math.abs(value)>=.0001 || !value) return `<mn>${esc(angka(value,4))}</mn>`;
  const [coef,exp]=value.toExponential(3).split('e').map(Number);
  return `<mrow><mn>${esc(angka(coef,3))}</mn><mo>×</mo><msup><mn>10</mn><mn>${exp}</mn></msup></mrow>`;
}
const mathFrac = (num,den) => `<mfrac><mrow>${num}</mrow><mrow>${den}</mrow></mfrac>`;
const labMath = body => `<span class="lab-equation"><math display="block"><mrow>${body}</mrow></math></span>`;
function liveRatio(symbol,numerator,denominator,value) {
  return labMath(symbol+'<mo>=</mo>'+mathFrac(numerator,denominator)+'<mo>≈</mo>'+mathNum(value));
}
const testNotation=(symbol,meaning)=>[
  [symbol,meaning],
  ['!Pembilang','Selisih estimasi sampel dari nilai menurut hipotesis nol.'],
  [String.raw`\mathrm{SE}`,'Galat standar yang dipakai sebagai pembagi.']
];
const band = '#bcebb5';

const LAB = {
  pengertian: simple('Klasifikasikan variabel','Pilih variabel ekonomi dan lihat bagaimana variabel dapat diringkas.',[
    select('jenis','Variabel',[
      ['kecamatan','Kecamatan kios'],['kepuasan','Tingkat kepuasan'],['suhu','Suhu ruang (°C)'],
      ['pesanan','Jumlah pesanan'],['omzet','Omzet harian'],['waktu','Durasi layanan']
    ])
  ], ({jenis})=>{
    const item = {
      kecamatan:['Kualitatif · nominal','Hitung jumlah per kategori.',['Kecamatan A','Kecamatan B','Kecamatan C'],[13,7,10]],
      kepuasan:['Kualitatif · ordinal','Urutkan kategori dan laporkan frekuensi atau median ordinal.',['Rendah','Sedang','Tinggi'],[3,8,12]],
      suhu:['Kuantitatif kontinu · interval','Mean dan selisih bermakna dalam °C.',['Hari 1','Hari 2','Hari 3'],[23,27,25]],
      pesanan:['Kuantitatif diskrit · rasio','Jumlah dan rata-rata pesanan bermakna.',['Kios A','Kios B','Kios C'],[7,12,10]],
      omzet:['Kuantitatif · rasio','Contoh agregat dalam juta rupiah.',['Kios A','Kios B','Kios C'],[2.1,3.8,3.2]],
      waktu:['Kuantitatif kontinu · rasio','Contoh durasi dalam menit.',['Hari 1','Hari 2','Hari 3'],[5.8,4.6,8.2]]
    }[jenis];
    const [jawab,note,labels,values]=item;
    return {jawab,note,chart:{series:[series(values.map((v,i)=>[i,v]),'bar')],labels,x:'Kelompok contoh',y:'Nilai'}};
  }),
  penyajian: simple('Tabel frekuensi dan grafik','Ubah data, banyak kelas, dan jenis grafik.',[
    field('data','Data mentah',dataDefault,'Pakai koma untuk pemisah, atau titik koma jika desimal memakai koma.'),
    slider('kelas','Banyak kelas',2,12,1,5),
    select('tipe','Tampilan',[['hist','Histogram'],['pol','Poligon frekuensi'],['ogive','Ogive'],['bar','Batang per nilai'],['pie','Lingkaran per nilai']])
  ], ({data,kelas,tipe})=>{
    const nums=daftar(data);
    const min=Math.min(...nums), asalMax=Math.max(...nums), max=asalMax===min ? min+1 : asalMax;
    const w=(max-min)/kelas;
    const count=Array(kelas).fill(0);
    nums.forEach(x=>count[Math.min(kelas-1,Math.floor((x-min)/w+1e-10))]++);
    let total=0;
    const rows=count.map((n,i)=>{
      total+=n;
      const interval='['+angka(min+i*w,4)+'; '+angka(min+(i+1)*w,4)+(i===kelas-1 ? ']' : ')');
      return [interval,n,persen(n/nums.length),total];
    });
    if (tipe==='bar' || tipe==='pie') {
      const values=[...new Set(nums)].sort((a,b)=>a-b);
      const vcount=values.map(x=>nums.filter(v=>v===x).length);
      const chart=tipe==='pie' ? {pie:vcount,labels:values.map(x=>angka(x))} : {
        series:[series(vcount.map((n,i)=>[i,n]),'bar')],labels:values.map(x=>angka(x)),x:'Nilai',y:'Frekuensi'
      };
      return {jawab:nums.length+' pengamatan',note:values.length+' nilai unik.',chart,
        table:tabel('Frekuensi per nilai',['Nilai','f','f/n'],values.map((v,i)=>[v,vcount[i],persen(vcount[i]/nums.length)]))};
    }
    let lines=[series(count.map((v,i)=>[min+(i+0.5)*w,v]),tipe==='hist'?'bar':'line','#357c57','Frekuensi',{width:tipe==='hist'?w:undefined,markers:true})];
    if (tipe==='ogive') lines=[series([[min,0],...rows.map((r,i)=>[min+(i+1)*w,r[3]])],'line','#357c57','Kumulatif',{markers:true})];
    return {jawab:nums.length+' pengamatan · '+kelas+' kelas',note:'Lebar kelas '+angka(w,4)+'. Kelas terakhir mencakup nilai maksimum.',
      chart:{series:lines,x:'Nilai',y:tipe==='ogive'?'Frekuensi kumulatif':'Frekuensi',xDomain:[min,max],yMin:0},
      table:tabel('Distribusi frekuensi',['Interval','f','f/n','Kumulatif'],rows)};
  }),
  pemusatan: simple('Rata-rata, median, modus, dan persentil','Ubah nilai pencilan dan amati ukuran pusat yang paling terpengaruh.',[
    field('data','Data mentah','2, 3, 3, 4, 5, 6, 8'),slider('out','Nilai tambahan',0,100,1,14),slider('p','Persentil',0,100,1,75),
    select('letak','Metode persentil',[['inc','Inklusif (INC)'],['exc','Eksklusif (EXC)']])
  ], ({data,out,p,letak})=>{
    const arr=[...daftar(data),out];
    const m=rata(arr), med=persentil(arr,0.5), pos=persentil(arr,p/100,letak==='exc');
    const values=[...new Set(arr)];
    const counts=values.map(v=>arr.filter(x=>x===v).length);
    const max=Math.max(...counts);
    const mode=counts.every(n=>n===max) ? 'tanpa pembeda' : values.filter((_,i)=>counts[i]===max).map(v=>angka(v)).join(', ');
    const geo=arr.every(x=>x>0) ? angka(Math.exp(rata(arr.map(Math.log)))) : 'perlu nilai positif';
    return {jawab:'Mean '+angka(m)+' · Median '+angka(med),
      equation:liveRatio('<mover><mi>x</mi><mo>¯</mo></mover>',mathNum(jumlah(arr)),mathNum(arr.length),m),
      notation:[[String.raw`\bar x`,'Rata-rata sampel.'],['!Pembilang','Jumlah nilai data termasuk nilai tambahan.'],['!Penyebut','Banyaknya nilai yang dihitung.']],
      note:'Modus '+mode+' · P'+p+' = '+(Number.isFinite(pos)?angka(pos):'posisi EXC di luar jangkauan data')+' · Geometrik '+geo,
      chart:{series:[series(dots(arr),'dot','#3e8560','Data'),series([[m,0],[m,0.8]],'line','#b6612b','Mean'),
        series([[med,0],[med,0.8]],'line','#3a628d','Median')],x:'Nilai',y:'Tumpukan titik',yMin:0,hideY:true}};
  }),
  penyebaran: simple('Sebaran dan momen','Geser nilai tambahan untuk melihat pengaruhnya pada varians, IQR, dan ekor.',[
    field('data','Data mentah','9, 10, 11, 11, 12, 14, 16, 17'),slider('out','Nilai tambahan',0,100,1,20),
    select('jenis','Pembagi varians',[['s','Sampel (n−1)'],['p','Populasi (n)']]),
    select('konvensi','Konvensi kuartil dan momen',[['dasar','Inklusif dan momen dasar'],['uas','UAS · EXC, SKEW, KURT']]),
    slider('threshold','Ambang pencilan |z|',1,5,0.25,3)
  ], ({data,out,jenis,konvensi,threshold=3})=>{
    const arr=[...daftar(data),out], mean=rata(arr), v=varians(arr,jenis==='s');
    const m=k=>rata(arr.map(x=>(x-mean)**k));
    const m2=m(2);
    const uas=konvensi==='uas';
    const [q1,q2,q3]=[.25,.5,.75].map(p=>persentil(arr,p,uas));
    const s=Math.sqrt(varians(arr));
    const z=arr.map(x=>(x-mean)/s);
    const {skew,kurt}=uas ? momenSpreadsheet(z) : {skew:m(3)/m2**1.5,kurt:m(4)/m2**2-3};
    return {jawab:'SD '+angka(Math.sqrt(v))+' · IQR '+angka(q3-q1),note:'Q₁ '+angka(q1)+' · Q₃ '+angka(q3)+' · Skewness '+angka(skew)+' · Excess '+angka(kurt)+
      ' · Varians '+angka(v)+' · Rentang '+angka(Math.max(...arr)-Math.min(...arr)),
      chart:{series:[series([[q1,.12],[q3,.12]],'line','#8bb86b','IQR',{thick:8}),series(dots(arr),'dot','#337c56','Data'),
        series([[q2,0],[q2,.40]],'line','#aa6434','Median')],x:'Nilai',hideY:true,yMin:0},
      table:tabel('Skor Z berbasis simpangan baku sampel',['Pengamatan','Nilai','Skor Z','Status'],
        arr.map((x,i)=>[i+1,x,z[i],Number.isFinite(z[i])?(Math.abs(z[i])>threshold?'Outlier':'Normal'):'Tak terdefinisi']))};
  }),
  indeks: simple('Keranjang harga dan kuantitas','Atur perubahan harga kedua barang dan jumlah beras yang dibeli pada periode kini.',[
    slider('beras','Harga beras kini (ribu)',5,26,0.5,12),slider('telur','Harga telur kini (ribu)',10,40,0.5,22),
    slider('q','Kuantitas beras kini',1,12,1,3)
  ], ({beras,telur,q})=>{
    const p0=[10,20], pt=[beras,telur], q0=[4,2], qt=[q,3];
    const cost=(p,n)=>jumlah(p.map((v,i)=>v*n[i]));
    const a=cost(p0,q0),b=cost(pt,q0),c=cost(p0,qt),d=cost(pt,qt);
    const L=100*b/a,P=100*d/c,F=Math.sqrt(L*P),Fq=100*Math.sqrt((c/a)*(d/b));
    return {jawab:'Fisher harga '+angka(F,2),note:'Laspeyres '+angka(L,2)+' · Paasche '+angka(P,2)+' · Fisher kuantitas '+angka(Fq,2)+' · Nilai '+angka(100*d/a,2),
      chart:{series:[series([[0,L],[1,P],[2,F],[3,Fq]],'bar')],labels:['Laspeyres','Paasche','Fisher (P)','Fisher (Q)'],
        hLines:[{v:100,c:'#ac653a'}],y:'Indeks (dasar = 100)'},
      table:tabel('Data keranjang',['Barang','p₀','pₜ','q₀','qₜ'],[['Beras',p0[0],pt[0],q0[0],qt[0]],['Telur',p0[1],pt[1],q0[1],qt[1]]])};
  }),
  peramalan: simple('Tren penjualan dan ramalan','Bandingkan metode pada deret yang sama. Data dimulai di periode 1.',[
    field('data','Penjualan per periode','12, 14, 13, 19, 18, 19, 18, 24, 23, 24, 23, 30'),
    select('jenis','Metode',[['ma','Moving average'],['ols','Least squares'],['semi','Semi-average'],['free','Freehand (garis pilihan)']]),
    slider('w','Jendela moving average',2,8,1,3),slider('a','Freehand · nilai pada t=1',0,50,1,12),slider('b','Freehand · kenaikan per periode',-5,12,0.5,1)
  ], ({data,jenis,w,a,b})=>{
    const y=daftar(data,4), n=y.length, x=urutRentang(1,n);
    let forecast=[], yNext, note;
    if (jenis==='ma') {
      need(w<=n,'Jendela moving average tidak boleh melebihi jumlah observasi.');
      forecast=urutRentang(w+1,n+1).map(t=>[t,rata(y.slice(t-w-1,t-1))]);
      yNext=forecast.at(-1)[1];
      note='Rata-rata '+w+' observasi terakhir untuk setiap ramalan satu langkah.';
    } else {
      let line;
      if (jenis==='ols') line=garisOLS(x,y);
      if (jenis==='free') line={a:a-b,b};
      if (jenis==='semi') {
        const split=Math.floor(n/2), x1=rata(x.slice(0,split)), x2=rata(x.slice(-split));
        const y1=rata(y.slice(0,split)), y2=rata(y.slice(-split));
        const slope=(y2-y1)/(x2-x1);
        line={a:y1-slope*x1,b:slope};
      }
      yNext=line.a+line.b*(n+1);
      forecast=[[1,line.a+line.b],[n+1,yNext]];
      note='Ŷₜ = '+angka(line.a)+(line.b<0?' − ':' + ')+angka(Math.abs(line.b))+'t.';
      if (jenis==='ols' && line.yy>0) note+=' R² = '+angka(1-line.sse/line.yy,4)+'.';
    }
    return {jawab:'Ramalan t = '+(n+1)+': '+angka(yNext,2),note,
      chart:{series:[series(x.map((t,i)=>[t,y[i]]),'line','#24774e','Penjualan',{markers:true}),
        series(forecast,'line','#a65736','Model / ramalan',{dash:true,markers:true})],x:'Periode',y:'Penjualan'}};
  }),
  probabilitas: simple('Tabel kejadian dan peluang bersyarat','Ubah hitungan tiap bagian tabel dan lihat bagaimana penyebut berpindah.',[
    slider('ab','A dan B',0,100,1,25),slider('a','Hanya A',0,100,1,35),
    slider('b','Hanya B',0,100,1,15),slider('other','Di luar A dan B',0,100,1,25),
    slider('n','Objek untuk pencacahan (n)',1,20,1,8),slider('r','Objek dipilih (r)',0,12,1,3)
  ], ({ab,a,b,other,n,r})=>{
    const total=ab+a+b+other;
    need(total>0,'Tambahkan sedikitnya satu pengamatan pada tabel.');
    const c=kombinasi(n,r);
    const p=Math.round(Math.exp(logKombinasi(n,r)+logGamma(r+1)));
    return {jawab:'P(A∪B) = '+persen((ab+a+b)/total),note:'P(A∩B) '+persen(ab/total)+' · P(A|B) '+
      (ab+b ? persen(ab/(ab+b)) : 'tak terdefinisi')+' · C(n,r) '+angka(c)+' · P(n,r) '+angka(p),
      chart:{series:[series([[0,ab],[1,a],[2,b],[3,other]],'bar')],labels:['A dan B','Hanya A','Hanya B','Di luar'],y:'Hitungan'},
      table:tabel('Tabulasi silang',['','B','Bᶜ','Total'],[['A',ab,a,ab+a],['Aᶜ',b,other,b+other],['Total',ab+b,a+other,total]])};
  }),
  diskrit: withModes('Massa probabilitas dan tabel kumulatif','Pilih model atau ubah parameter untuk melihat bentuk distribusinya.',[
    ['bin','Binomial'],['poi','Poisson'],['hip','Hipergeometrik']
  ],[], mode=>({
    bin:[slider('n','Banyak percobaan (n)',1,150,1,12),slider('p','Peluang sukses (p)',0,1,.01,.30),number('k','Ambang bilangan bulat (k)',4,0,150,1)],
    poi:[slider('lambda','Laju rata-rata (λ)',.1,30,.1,4),number('k','Ambang bilangan bulat (k)',4,0,150,1)],
    hip:[number('N','Ukuran populasi (N)',20,2,200,1),number('K','Sukses dalam populasi (K)',5,0,200,1),number('n','Ukuran sampel (n)',4,1,200,1),
      number('k','Ambang bilangan bulat (k)',2,0,200,1)]
  })[mode],(d,mode)=>{
    const {n,p,k,N,K,lambda}=d;
    let low=0, high, pmf, m, v;
    if (mode==='bin') { high=n; pmf=i=>binomial(n,p,i); m=n*p; v=n*p*(1-p); }
    if (mode==='poi') { high=Math.max(k,Math.ceil(lambda+8*Math.sqrt(lambda)+8)); pmf=i=>poisson(lambda,i); m=lambda; v=lambda; }
    if (mode==='hip') {
      need(K<=N && n<=N,'K dan n tidak boleh melebihi N.');
      low=Math.max(0,n-N+K); high=Math.min(n,K); pmf=i=>hiper(N,K,n,i); m=n*K/N; v=m*(1-K/N)*(N-n)/(N-1);
    }
    const points=urutRentang(low,high).map(i=>[i,pmf(i)]);
    const left=Math.min(1,jumlah(points.filter(([i])=>i<=k).map(([,mass])=>mass)));
    let total=0;
    return {jawab:'P(X ≤ '+k+') = '+persen(left,4),note:'P(X = '+k+') '+persen(k>=low&&k<=high ? pmf(k) : 0,4)+' · Mean '+angka(m)+' · Varians '+angka(v)+' · SD '+angka(Math.sqrt(v)),
      chart:{series:[series(points,'bar','#b3cbb9','Peluang',{width:.75,colors:points.map(([i])=>i<=k?'#438461':'#a7c4ac')})],x:'k',y:'P(X = k)'},
      table:tabel('Tabel peluang'+(mode==='poi'?' (hingga '+high+')':''),['k','P(X = k)','P(X ≤ k)'],
        points.map(([i,mass])=>[i,mass,Math.min(1,total+=mass)]))};
  }),
  normal: withModes('Kurva normal','Geser parameter dan baca luas di bawah kurva.',[
    ['normal','Peluang normal'],['baku','Tabel normal baku'],['aproks','Pendekatan binomial']
  ],[], mode=>({
    normal:[slider('m','Rata-rata (μ)',-10,20,.5,0),slider('s','Simpangan baku (σ)',.5,10,.5,1),slider('a','Batas bawah (a)',-20,35,.5,-1),slider('b','Batas atas (b)',-20,35,.5,1)],
    baku:[slider('z','Skor Z',-4,4,.01,1.23)],
    aproks:[number('n','Banyak percobaan (n)',120,1,200,1),slider('p','Peluang sukses (p)',.01,.99,.01,.3),number('a','Sukses minimum',32,0,200,1),number('b','Sukses maksimum',44,0,200,1)]
  })[mode],(d,mode)=>{
    let {m,s,a,b}=d;
    if (mode==='baku') { m=0; s=1; a=-Infinity; b=d.z; }
    if (mode==='aproks') {
      need(a<=b && b<=d.n,'Gunakan minimum ≤ maksimum ≤ n.');
      m=d.n*d.p; s=Math.sqrt(d.n*d.p*(1-d.p)); a-=.5; b+=.5;
    }
    need(a<=b,'Batas bawah harus lebih kecil atau sama dengan batas atas.');
    const zA=(a-m)/s, zB=(b-m)/s;
    const chance=zA>0 ? ekorNormal(zA)-ekorNormal(zB) : cdfNormal(zB)-cdfNormal(zA);
    const low=Math.min(m-4*s,Number.isFinite(a)?a:b), high=Math.max(m+4*s,b);
    const pdf=x=>pdfNormal((x-m)/s)/s;
    const bounded=[Math.max(a,low), Math.min(b,high)];
    const exact=mode==='aproks' ? jumlah(urutRentang(d.a,d.b).map(k=>binomial(d.n,d.p,k))) : undefined;
    const note=mode==='aproks' ? 'Batas terkoreksi '+angka(a)+' hingga '+angka(b)+' · Eksak '+persen(exact,3)+
      (Math.min(m,d.n-m)<10 ? ' · Periksa syarat np dan n(1−p) ≥ 10.' : '') :
      mode==='baku' ? 'Φ(z) adalah peluang kumulatif di kiri skor Z.' : 'z bawah '+angka(zA)+' · z atas '+angka(zB);
    const title=mode==='baku' ? 'P(Z ≤ '+angka(b)+')' : 'P('+angka(d.a)+' ≤ X ≤ '+angka(d.b)+')';
    const chart={series:[series(kurva(...bounded,pdf),'area',band),
      series(kurva(low,high,pdf),'line','#297a54')],x:mode==='baku'?'Skor Z':'Nilai X',y:'Densitas',yMin:0,xDomain:[low,high]};
    const zrow=Math.floor(Math.abs(d.z||0)*10+1e-8)/10*Math.sign(d.z||1);
    const rows=urutRentang(0,9).map(i=>{ const z=zrow+(d.z<0?-1:1)*i/100; return [angka(z,2),angka(cdfNormal(z),6)]; });
    return {jawab:title+' = '+persen(chance,3),probability:chance,note,chart,
      equation:mode==='normal' ? liveRatio('<msub><mi>z</mi><mi>a</mi></msub>',mathNum(a)+'<mo>−</mo>'+(m<0?'<mo>(</mo>'+mathNum(m)+'<mo>)</mo>':mathNum(m)),mathNum(s),zA) : '',
      notation:[[String.raw`z_a`,'Skor normal baku pada batas bawah.'],['a','Batas bawah interval.'],[String.raw`\mu,\ \sigma`,'Rata-rata dan simpangan baku distribusi.']],
      table:mode==='baku'?tabel('Potongan tabel Z · kumulatif kiri',['z','Φ(z)'],rows):undefined};
  })
};

const testOutput = (value,tail,alpha,df) => {
  const right=df ? x=>ekorT(x,df) : ekorNormal;
  const p=tail==='dua' ? 2*right(Math.abs(value)) : right(tail==='kiri' ? -value : value);
  const width=Math.max(4,Math.min(12,Math.abs(value)*1.12));
  const pdf=df ? x=>pdfT(x,df) : pdfNormal;
  const boundary=Math.min(width,Math.abs(value));
  const spans=tail==='dua' ? [[-width,-boundary],[boundary,width]] :
    tail==='kanan' ? [[Math.max(-width,Math.min(width,value)),width]] : [[-width,Math.max(-width,Math.min(width,value))]];
  const shading=spans.map(([min,max])=>series(kurva(min,max,pdf),'area',band));
  return {p,putusan:p<=alpha?'Tolak H₀':'Gagal menolak H₀',
    chart:{series:[...shading,series(kurva(-width,width,pdf),'line','#397e58')],y:'Densitas',x:df?'Statistik t':'Statistik Z',yMin:0}};
};
const pText=p=>p<0.00001?'< 0,00001':angka(p,5);
const nilP=p=>'p '+(p<.00001 ? pText(p) : '= '+pText(p));
const meanFields=(pref='',tag='',defaults=[50,8,25],minN=2)=>[
  number('m'+pref,'Rata-rata'+tag,defaults[0],-1e6,1e6),number('s'+pref,'Simpangan baku'+tag,defaults[1],.001,1e6),
  number('n'+pref,'Ukuran sampel'+tag,defaults[2],minN,1e6,1)
];
const propFields=(pref='',tag='',defaults=[55,100])=>[
  number('x'+pref,'Jumlah sukses'+tag,defaults[0],0,1e6,1),number('n'+pref,'Ukuran sampel'+tag,defaults[1],1,1e6,1)
];
const checkProp=(x,n)=>need(x<=n,'Jumlah sukses tidak boleh melebihi ukuran sampel.');
const cukup = (x,n) => Math.min(x,n-x)>=10;
const welch=(a,b,d1,d2)=>(a+b)**2/(a*a/d1+b*b/d2);

Object.assign(LAB,{
  keputusan:simple('Matriks laba dan pohon keputusan','Atur peluang dan laba. Pilih cara menilai strategi.',[
    select('metode','Kriteria',[['emv','EMV dan EVPI'],['min','Maximin'],['max','Maximax'],['regret','Minimax regret'],['lap','Laplace'],['hur','Hurwicz']]),
    select('grafik','Tampilan',[['pohon','Pohon keputusan'],['skor','Skor keputusan']]),
    slider('p','Peluang ramai',0,1,.01,.60),slider('optim','Bobot optimisme (Hurwicz)',0,1,.05,.60),
    number('a','Stok kecil · laba ramai',12,-10000,10000),number('b','Stok kecil · laba sepi',8,-10000,10000),
    number('c','Stok besar · laba ramai',25,-10000,10000),number('d','Stok besar · laba sepi',-4,-10000,10000)
  ],({metode,grafik,p,optim,a,b,c,d})=>{
    const best=[Math.max(a,c),Math.max(b,d)];
    const emv=(x,y)=>p*x+(1-p)*y;
    const max=a=>Math.max(...a);
    const min=a=>Math.min(...a);
    const evalRow= row=>({
      emv:emv(...row),min:min(row),max:max(row),lap:rata(row),hur:optim*max(row)+(1-optim)*min(row),
      regret:Math.max(best[0]-row[0],best[1]-row[1])
    })[metode];
    const [vA,vB]=[[a,b],[c,d]].map(evalRow);
    const pick=vA===vB?'Kedua pilihan seri':(metode==='regret'?vA<vB:vA>vB)?'Pilih stok kecil':'Pilih stok besar';
    const evpi=emv(...best)-Math.max(emv(a,b),emv(c,d));
    return {jawab:pick,note:'Skor kecil '+angka(vA)+' · Skor besar '+angka(vB)+(metode==='emv' ? ' · EVPI '+angka(evpi) : ''),
      chart:grafik==='pohon' ? {tree:{p,branches:[[a,b],[c,d]],weights:[emv(a,b),emv(c,d)]}} :
        {series:[series([[0,vA],[1,vB]],'bar')],labels:['Stok kecil','Stok besar'],y:'Skor keputusan'},
      table:tabel('Cabang dan payoff',['Pilihan','Ramai '+persen(p),'Sepi '+persen(1-p),'EMV'],[['Stok kecil',a,b,emv(a,b)],['Stok besar',c,d,emv(c,d)]])};
  }),
  sampling:withModes('Pengambilan sampel berulang','Ubah n untuk membandingkan distribusi empiris dan standard error.',[
    ['mean','Rata-rata dari populasi miring'],['prop','Proporsi sampel']
  ],[slider('n','Ukuran tiap sampel',5,150,1,35)],mode=>mode==='mean' ?
    [slider('m','Mean populasi eksponensial',2,25,.5,10),slider('seed','Ulangan simulasi',1,12,1,1)] :
    [slider('p','Proporsi populasi (p)',.05,.95,.01,.30),number('N','Populasi N untuk FPC (0 = IID)',0,0,2000,1),slider('seed','Ulangan simulasi',1,12,1,1)],(d,mode)=>{
    const {n,N}=d;
    need(mode!=='prop' || N===0 || (N>=n && N>=2),'Untuk FPC, masukkan N ≥ n atau 0 untuk sampling IID.');
    let state=d.seed;
    const draw=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0; return (state+0.5)/4294967296;};
    const m=mode==='mean'?d.m:N?Math.round(N*d.p)/N:d.p;
    const baseSE=mode==='mean'?m/Math.sqrt(n):Math.sqrt(m*(1-m)/n);
    const se=N ? baseSE*Math.sqrt((N-n)/(N-1)) : baseSE;
    const results=Array.from({length:750},()=>{
      let sum=0, remains=Math.round(m*N);
      for (let i=0;i<n;i++) {
        if (mode==='mean') sum+=-m*Math.log(draw());
        else {
          const hit=Number(draw()<(N ? remains/(N-i) : m));
          sum+=hit;
          remains-=hit;
        }
      }
      return sum/n;
    });
    const shortest=Math.min(...results), tallest=Math.max(...results);
    const step=(tallest-shortest)/18 || .04;
    const bins=Array(tallest===shortest?1:18).fill(0);
    results.forEach(v=>bins[Math.min(bins.length-1,Math.floor((v-shortest)/step))]++);
    const offset=tallest===shortest?shortest-step/2:shortest;
    return {jawab:'SE teori '+angka(se,4)+' · SE simulasi '+angka(Math.sqrt(varians(results)),4),
      note:'750 sampel · mean teori '+angka(m,4)+' · mean simulasi '+angka(rata(results),4)+(N?' · Tanpa pengembalian.':' · Sampling IID.'),
      chart:{series:[series(bins.map((v,i)=>[offset+(i+.5)*step,v]),'bar','#4e8b63','Frekuensi',{width:step*.95})],
        x:mode==='mean'?'Rata-rata sampel':'Proporsi sampel',y:'Frekuensi',yMin:0}};
  }),
  pendugaan:withModes('Interval keyakinan dan ukuran sampel','Pilih estimand. Bandingkan lebar interval saat tingkat keyakinan berubah.',[
    ['mean','Mean · satu sampel (t)'],['prop','Proporsi · satu sampel'],['mean2','Selisih mean · Welch'],['prop2','Selisih dua proporsi'],['n','Menentukan ukuran sampel']
  ],[select('conf','Tingkat keyakinan',[['0.95','95%'],['0.90','90%'],['0.99','99%']])],mode=>({
    mean:meanFields(),prop:[...propFields(),select('method','Metode',[['wilson','Wilson'],['wald','Wald (aproksimasi)']])],
    mean2:[...meanFields('1',' A',[52,10,16]),...meanFields('2',' B',[48,14,24])],
    prop2:[...propFields('1',' A',[88,160]),...propFields('2',' B',[70,175])],
    n:[number('sigma','Simpangan baku awal untuk mean',10,.001,1e6),number('E','Margin galat mean',1,.001,1e6),
      number('p','Proporsi dugaan awal',.5,.001,.999),number('ep','Margin galat proporsi',.03,.001,.999),
      number('population','Ukuran populasi untuk Slovin',540,1,1e7,1)]
  })[mode],(d,mode)=>{
    const critical=invers(cdfNormal,(1+d.conf)/2);
    if (mode==='n') {
      const vals=[Math.ceil((critical*d.sigma/d.E)**2),Math.ceil(critical**2*d.p*(1-d.p)/d.ep**2)];
      if (d.conf===0.95) vals.push(Math.ceil(d.population/(1+d.population*d.ep**2)));
      return {jawab:'n mean '+angka(vals[0])+' · n proporsi '+angka(vals[1])+(vals.length===3?' · Slovin '+angka(vals[2]):''),
        note:'Nilai kritis z* '+angka(critical,4)+'. Perbandingan Slovin tersedia pada keyakinan 95%.',
        chart:{series:[series(vals.map((v,i)=>[i,v]),'bar')],labels:['Rata-rata','Lind','Slovin'].slice(0,vals.length),y:'Ukuran sampel'}};
    }
    let estimate,se,df,margin,center,warning='';
    if (mode==='mean') { estimate=d.m; se=d.s/Math.sqrt(d.n); df=d.n-1; }
    if (mode==='mean2') {
      const a=d.s1**2/d.n1,b=d.s2**2/d.n2;
      estimate=d.m1-d.m2; se=Math.sqrt(a+b); df=welch(a,b,d.n1-1,d.n2-1);
    }
    if (mode==='prop') {
      checkProp(d.x,d.n);
      estimate=d.x/d.n; se=Math.sqrt(estimate*(1-estimate)/d.n);
      if (d.method==='wilson') {
        const factor=1+critical**2/d.n;
        center=(estimate+critical**2/(2*d.n))/factor;
        margin=critical*Math.sqrt(se**2+critical**2/(4*d.n**2))/factor;
      } else {
        need(cukup(d.x,d.n),'Hitungan sukses dan gagal terlalu kecil untuk Wald. Pilih Wilson.');
      }
    }
    if (mode==='prop2') {
      checkProp(d.x1,d.n1); checkProp(d.x2,d.n2);
      const a=d.x1/d.n1,b=d.x2/d.n2;
      need(cukup(d.x1,d.n1)&&cukup(d.x2,d.n2),'Kedua sampel memerlukan minimal 10 sukses dan 10 gagal untuk interval Wald ini.');
      estimate=a-b; se=Math.sqrt(a*(1-a)/d.n1+b*(1-b)/d.n2);
      warning=' · Interval Wald';
    }
    if (margin===undefined) {
      center=estimate;
      margin=se*(df?invers(x=>cdfT(x,df),(1+d.conf)/2):critical);
    }
    const bounds=[center-margin,center+margin];
    return {jawab:'IK '+persen(d.conf)+': ['+bounds.map(v=>angka(v,4)).join('; ')+']',note:'Estimasi '+angka(estimate,4)+' · SE '+angka(se,4)+(df?' · df '+angka(df,2):'')+warning,
      chart:{series:[series(bounds.map(x=>[x,.45]),'line','#559471','Interval',{markers:true,thick:4}),
        series([[estimate,.45]],'dot','#ac623b','Estimasi')],x:'Nilai parameter',hideY:true,yMin:0}};
  }),
  'uji-z':withModes('Uji Z rata-rata dan proporsi','Tentukan arah, tingkat signifikansi, dan statistik sampel.',[
    ['mean','Satu rata-rata'],['mean2','Dua rata-rata independen'],['prop','Satu proporsi'],['prop2','Dua proporsi independen']
  ],[select('tail','Alternatif',optionsTail),select('alpha','Signifikansi (α)',optionsAlpha)],mode=>({
    mean:[number('null','μ₀',50,-1e6,1e6),...meanFields('',' (σ diketahui)',[51,5,100])],
    mean2:[number('null','Selisih nol (Δ₀)',0,-1e6,1e6),...meanFields('1',' A (σ diketahui)',[52,8,80]),...meanFields('2',' B (σ diketahui)',[48,10,75])],
    prop:[number('null','Proporsi nol (p₀)',.5,.001,.999),...propFields()],
    prop2:[...propFields('1',' A',[72,120]),...propFields('2',' B',[50,125])]
  })[mode],(d,mode)=>{
    let delta,se,expected;
    if (mode==='mean') {
      delta=d.m-d.null;
      se=d.s/Math.sqrt(d.n);
    }
    if (mode==='mean2') {
      delta=(d.m1-d.m2)-d.null;
      se=Math.sqrt(d.s1**2/d.n1+d.s2**2/d.n2);
    }
    if (mode==='prop') {
      checkProp(d.x,d.n);
      expected=cukup(d.n*d.null,d.n);
      delta=d.x/d.n-d.null;
      se=Math.sqrt(d.null*(1-d.null)/d.n);
    }
    if (mode==='prop2') {
      checkProp(d.x1,d.n1); checkProp(d.x2,d.n2);
      const p=(d.x1+d.x2)/(d.n1+d.n2);
      need(p>0 && p<1,'Perlu setidaknya satu sukses dan satu gagal pada data gabungan.');
      expected=cukup(p*d.n1,d.n1)&&cukup(p*d.n2,d.n2);
      delta=d.x1/d.n1-d.x2/d.n2;
      se=Math.sqrt(p*(1-p)*(1/d.n1+1/d.n2));
    }
    const z=delta/se;
    const result=testOutput(z,d.tail,d.alpha);
    return {jawab:'Z = '+angka(z,4)+' · '+nilP(result.p),
      equation:liveRatio('<mi>z</mi>',mathNum(delta),mathNum(se),z),
      notation:testNotation('z','Statistik uji Z.'),
      note:result.putusan+' pada α = '+persen(d.alpha)+'.'+(expected===false?' Syarat hitungan harapan ≥ 10 belum terpenuhi. Perlakukan nilai p sebagai ilustrasi.':''),
      chart:result.chart};
  }),
  'uji-t':withModes('Kalkulator uji t Student','Pilih desain yang sesuai dengan cara pengamatan dikumpulkan.',[
    ['mean','Satu rata-rata'],['pair','Berpasangan'],['welch','Independen · Welch'],['pool','Independen · varians gabungan']
  ],[select('tail','Alternatif',optionsTail),select('alpha','Signifikansi (α)',optionsAlpha)],mode=>[
    number('null',mode==='mean'?'Rata-rata nol (μ₀)':'Selisih nol (δ₀)',mode==='mean'?20:0,-1e6,1e6),
    ...(mode==='mean'?meanFields('','',[24,6,9]) : mode==='pair'?pairedFields():
      [...meanFields('1',' A',[23,5,8]),...meanFields('2',' B',[18,2,12])])
  ],(d,mode)=>{
    let effect,se,df;
    if (mode==='mean') { effect=d.m; se=d.s/Math.sqrt(d.n); df=d.n-1; }
    if (mode==='pair') {
      const x=daftar(d.x),y=daftar(d.y);
      need(x.length===y.length,'Jumlah pengamatan sebelum dan sesudah harus sama.');
      const dif=y.map((v,i)=>v-x[i]);
      effect=rata(dif); se=Math.sqrt(varians(dif)/dif.length); df=dif.length-1;
    }
    if (mode==='welch' || mode==='pool') {
      effect=d.m1-d.m2;
      const a=d.s1**2/d.n1,b=d.s2**2/d.n2;
      if (mode==='welch') { se=Math.sqrt(a+b); df=welch(a,b,d.n1-1,d.n2-1); }
      else {
        df=d.n1+d.n2-2;
        se=Math.sqrt(((d.n1-1)*d.s1**2+(d.n2-1)*d.s2**2)/df*(1/d.n1+1/d.n2));
      }
    }
    need(se>0,'Standard error harus positif. Masukkan data dengan variasi selisih yang memadai.');
    const t=(effect-d.null)/se, result=testOutput(t,d.tail,d.alpha,df);
    return {jawab:'t = '+angka(t,4)+' · '+nilP(result.p),
      equation:liveRatio('<mi>t</mi>',mathNum(effect-d.null),mathNum(se),t),
      notation:testNotation('t','Statistik uji t.'),
      note:result.putusan+' pada α = '+persen(d.alpha)+' · df '+angka(df,3)+' · SE '+angka(se,4),chart:result.chart};
  }),
  regresi:simple('Diagram pencar, garis OLS, dan uji slope','Ganti pasangan X dan Y, atau geser lokasi untuk melihat prediksi.',[
    field('x','Data X','1, 2, 3, 4, 5, 6, 7, 8'),field('y','Data Y','2, 4, 4, 6, 7, 6, 9, 10'),
    slider('target','X untuk prediksi',0,12,.5,5)
  ],({x,y,target})=>{
    const xs=daftar(x,3),ys=daftar(y,3),n=xs.length;
    need(n===ys.length,'Jumlah data X dan Y harus sama.');
    const fit=garisOLS(xs,ys);
    const se=Math.sqrt(fit.sse/(n-2)/fit.xx), p=se>1e-12 ? 2*ekorT(Math.abs(fit.b/se),n-2) : NaN;
    const predict=v=>fit.a+fit.b*v;
    const low=Math.min(...xs,target), high=Math.max(...xs,target);
    return {jawab:'Ŷ('+angka(target)+') = '+angka(predict(target),4),
      note:'a '+angka(fit.a,4)+' · b '+angka(fit.b,4)+' · r '+angka(fit.r,4)+' · R² '+angka(fit.r**2,4)+' · '+
        (Number.isFinite(p)?nilP(p)+' (slope nol, dua sisi)':'uji slope tidak terdefinisi pada kecocokan sempurna')+
        ((target<Math.min(...xs)||target>Math.max(...xs))?' · Prediksi ekstrapolasi.':''),
      chart:{series:[series([[low,predict(low)],[high,predict(high)]],'line','#397e58','Garis OLS'),
        series(xs.map((v,i)=>[v,ys[i]]),'dot','#264b69','Pasangan X,Y'),series([[target,predict(target)]],'dot','#ba6539','Prediksi')],
        x:'X',y:'Y'}};
  }),
  'chi-kuadrat':withModes('Uji khi-kuadrat','Susun hitungan harapan atau bandingkan varians terhadap patokan.',[
    ['fit','Kesesuaian · peluang setara'],['ind','Independensi · 2 × 2'],['var','Satu varians · dua sisi']
  ],[select('alpha','Signifikansi (α)',optionsAlpha)],mode=>({
    fit:[field('o','Hitungan observasi','20, 30, 50')],
    ind:[number('a','Kota · digital',45,0,100000,1),number('b','Kota · tunai',15,0,100000,1),
      number('c','Desa · digital',25,0,100000,1),number('d','Desa · tunai',15,0,100000,1)],
    var:[number('n','Ukuran sampel',16,2,10000,1),number('s2','Varians sampel',25,.001,1e8),number('sigma2','Varians menurut H₀',9,.001,1e8)]
  })[mode],(d,mode)=>{
    let df,stat,table,warning='';
    if (mode==='var') { df=d.n-1; stat=df*d.s2/d.sigma2; }
    else {
      const o=mode==='fit'?daftar(d.o,2):[d.a,d.b,d.c,d.d];
      need(o.length<=30 && o.every(v=>v>=0 && Number.isInteger(v)) && jumlah(o)>0,
        'Masukkan 2–30 hitungan bulat nonnegatif dengan total positif.');
      const n=jumlah(o);
      const e=mode==='fit'?o.map(()=>n/o.length):[(d.a+d.b)*(d.a+d.c)/n,(d.a+d.b)*(d.b+d.d)/n,
        (d.c+d.d)*(d.a+d.c)/n,(d.c+d.d)*(d.b+d.d)/n];
      need(e.every(v=>v>0),'Setiap baris dan kolom harus memiliki total positif.');
      if (e.some(v=>v<5)) warning=' · Beberapa hitungan harapan < 5. Nilai p hanya ilustrasi.';
      df=mode==='fit'?o.length-1:1;
      stat=jumlah(o.map((v,i)=>(v-e[i])**2/e[i]));
      table=tabel('Hitungan dan residual',['Sel','Observasi','Harapan','Residual Pearson'],
        o.map((v,i)=>[mode==='fit'?(i+1):['Kota · digital','Kota · tunai','Desa · digital','Desa · tunai'][i],v,e[i],(v-e[i])/Math.sqrt(e[i])]));
    }
    const right=ekorChi(stat,df), p=mode==='var'?2*Math.min(right,1-right):right;
    const low=Math.max(0,Math.min(.03,df-8*Math.sqrt(2*df))), high=Math.max(df+6*Math.sqrt(2*df),Math.min(stat*1.1,df+14*Math.sqrt(2*df)));
    const pdf=x=>pdfChi(x===0&&df<=2?.015:x,df);
    let shaded;
    if (mode==='var') {
      const tail=p/2;
      const left=tail===0?low:invers(x=>1-ekorChi(x,df),Math.max(tail,1e-14),0,Math.max(15,high));
      const upper=tail===0?high:invers(x=>1-ekorChi(x,df),Math.min(1-tail,1-1e-14),0,Math.max(15,high));
      shaded=[series(kurva(low,Math.min(left,high),pdf),'area',band),series(kurva(Math.min(upper,high),high,pdf),'area',band)];
    } else shaded=[series(kurva(Math.min(stat,high),high,pdf),'area',band)];
    return {jawab:'χ² = '+angka(stat,4)+' · '+nilP(p),note:(p<=d.alpha?'Tolak H₀':'Gagal menolak H₀')+' · df '+df+warning,table,
      chart:{series:[...shaded,series(kurva(low,high,pdf),'line','#377f59')],x:'Statistik χ²',y:'Densitas',yMin:0}};
  })
});

function plotSize(canvas) {
  const box=canvas.getBoundingClientRect();
  const w=Math.max(1,box.width),h=Math.max(1,box.height);
  const ratio=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
  const ctx=canvas.getContext('2d');
  ctx.scale(ratio,ratio);
  return {ctx,w,h};
}

function drawPie(ctx,w,h,values,labels) {
  const palette=['#317453','#71a575','#afc97f','#d5af64','#8979a5','#64919c','#bb815f','#507b69'];
  const all=jumlah(values);
  const r=Math.min(h*.32,w*.20);
  let arc=-Math.PI/2;
  for (let i=0;i<values.length;i++) {
    ctx.fillStyle=palette[i%palette.length];
    const next=arc+Math.PI*2*values[i]/all;
    ctx.beginPath(); ctx.moveTo(w*.29,h/2); ctx.arc(w*.29,h/2,r,arc,next); ctx.closePath(); ctx.fill();
    arc=next;
  }
  const rows=Math.min(values.length,8);
  ctx.font='11px system-ui';
  ctx.textAlign='left'; ctx.textBaseline='middle';
  for (let i=0;i<rows;i++) {
    const y=h/2+(i-(rows-1)/2)*15;
    ctx.fillStyle=palette[i%palette.length];
    ctx.fillRect(w*.55,y-4,8,8);
    ctx.fillStyle='#406051';
    ctx.fillText(labels[i]+' · '+persen(values[i]/all,1),w*.55+12,y,w*.41-12);
  }
  if (values.length>rows) ctx.fillText('Rincian di tabel',w*.55+12,h/2+(rows+1)*7.5);
}

function drawTree(ctx,w,h,tree) {
  const root=[22,h/2], nodes=[[w*.43,h*.29],[w*.43,h*.71]];
  const ends=[.15,.39,.61,.85].map(y=>[w-19,h*y]);
  const [p1,p2]=[persen(tree.p),persen(1-tree.p)];
  const edge=(a,b,color)=>{
    ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=1.5;
    ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  };
  const txt=(value,x,y)=>{
    ctx.fillStyle='#345746'; ctx.font='11px system-ui'; ctx.fillText(value,x,y,w*.29);
  };
  const circle=(x,y)=>{
    ctx.beginPath(); ctx.arc(x,y,4.5,0,2*Math.PI); ctx.fillStyle='#317856'; ctx.fill();
  };
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  nodes.forEach((node,i)=>{
    edge(root,node,'#538166');
    txt(i===0?'Stok kecil':'Stok besar',w*.21,(root[1]+node[1])/2+(i?11:-11));
    tree.branches[i].forEach((value,j)=>{
      const end=ends[2*i+j];
      edge(node,end,'#7c9e84'); circle(...end);
      txt((j===0?'Ramai ':'Sepi ')+(j===0?p1:p2),w*.70,(node[1]+end[1])/2+(j===0?-10:10));
      txt(angka(value),end[0]-10,end[1]-12);
    });
    circle(...node);
    txt('EMV '+angka(tree.weights[i]),node[0],node[1]+14);
  });
  ctx.fillStyle='#2b7251'; ctx.fillRect(root[0]-5,root[1]-5,10,10);
}

const compact = value => Math.abs(value)>=1e4 ?
  new Intl.NumberFormat('id-ID',{notation:'compact',maximumFractionDigits:1}).format(value) :
  angka(value,Math.abs(value)<1?3:2);

function drawPlot(canvas,plot,{dark=false}={}) {
  const {ctx,w,h}=plotSize(canvas);
  const grid=dark?'#496b57':'#dce9dc';
  const axisText=dark?'#e0ecde':'#4a6253';
  if (!plot) {
    ctx.font='14px system-ui'; ctx.fillStyle=axisText; ctx.textAlign='center';
    ctx.fillText('Grafik muncul ketika masukan valid.',w/2,h/2);
    return;
  }
  if (plot.pie) { drawPie(ctx,w,h,plot.pie,plot.labels); return; }
  if (plot.tree) { drawTree(ctx,w,h,plot.tree); return; }
  const points=plot.series.flatMap(s=>s.points);
  const bars=plot.series.some(s=>s.kind==='bar');
  const left=plot.hideY?16:dark?38:52, right=17, top=plot.y?24:17, bottom=plot.x?40:29;
  const pw=w-left-right, ph=h-top-bottom;
  if (pw<30 || ph<20) return;
  const xs=points.map(point=>point[0]), ys=points.map(point=>point[1]);
  const xBase=[Math.min(...xs),Math.max(...xs)];
  const barWidth=Math.max(...plot.series.filter(s=>s.kind==='bar').map(s=>s.width??.64),0);
  const pad=plot.labels?.length ? .5 : bars ? barWidth*.55 : (xBase[1]-xBase[0])*.06 || .5;
  let [xmin,xmax]=plot.xDomain||[xBase[0]-pad,xBase[1]+pad];
  if (xmin===xmax) { xmin-=.5; xmax+=.5; }
  const rules=(plot.hLines||[]).map(rule=>rule.v);
  const low=Math.min(...ys,...rules), high=Math.max(...ys,...rules);
  const padding=(high-low)*.10||.1;
  let ymin=plot.yMin??(bars?Math.min(0,low-padding):low-padding), ymax=high+padding;
  if (bars) ymax=Math.max(0,ymax);
  if (plot.yMax) ymax=plot.yMax;
  if (ymax<=ymin) ymax=ymin+1;
  const px=x=>left+(x-xmin)/(xmax-xmin)*pw;
  const py=y=>top+(ymax-y)/(ymax-ymin)*ph;

  ctx.font=(dark?'11':'10')+'px system-ui';
  ctx.textBaseline='middle';
  for (let i=0;i<=4;i++) {
    const val=ymin+(ymax-ymin)*i/4, y=py(val);
    ctx.beginPath(); ctx.strokeStyle=grid; ctx.lineWidth=1;
    ctx.moveTo(left,y); ctx.lineTo(w-right,y); ctx.stroke();
    if (!plot.hideY) {
      ctx.fillStyle=axisText; ctx.textAlign='right';
      ctx.fillText(compact(val),left-5,y,44);
    }
  }
  const xN=Math.max(2,Math.min(6,Math.floor(pw/58)));
  const labelStep=plot.labels?Math.max(1,Math.ceil(plot.labels.length/xN)):1;
  const ticks=plot.ticks ? plot.ticks.map(x=>[x,compact(x)]) : plot.labels ? plot.labels.map((label,i)=>[i,label]).filter(([i])=>i%labelStep===0) :
    Array.from({length:xN+1},(_,i)=>{
      const val=xmin+(xmax-xmin)*i/xN;
      return [val,compact(val)];
    });
  if (dark) {
    for (const [x] of ticks) {
      ctx.beginPath();ctx.strokeStyle=grid;ctx.moveTo(px(x),top);ctx.lineTo(px(x),h-bottom);ctx.stroke();
    }
  }
  ctx.fillStyle=axisText; ctx.textAlign='center';
  ticks.forEach(([x,label])=>ctx.fillText(label,px(x),h-bottom+12,Math.max(33,pw/Math.min(xN+1,ticks.length)+3)));
  if (plot.x) ctx.fillText(plot.x,left+pw/2,h-10,pw);
  if (plot.y) { ctx.textAlign='left'; ctx.fillText(plot.y,9,12,w-18); }

  ctx.save();
  ctx.beginPath();ctx.rect(left-1,top-4,pw+2,ph+7);ctx.clip();
  for (const line of plot.series) {
    if (!line.points.length) continue;
    const aligned=line.points.map(([x,y])=>[px(x),py(y)]);
    ctx.strokeStyle=ctx.fillStyle=line.color;
    ctx.lineWidth=line.thick||2.2;
    ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.setLineDash(line.dash?[5,4]:[]);
    if (line.kind==='bar') {
      const width=(line.width??.64)/(xmax-xmin)*pw;
      const base=py(Math.max(ymin,0));
      aligned.forEach(([x,y],i)=>{
        ctx.fillStyle=line.colors?.[i]||line.color;
        ctx.fillRect(x-width/2+.4,Math.min(base,y),Math.max(.2,width-.8),Math.abs(base-y));
      });
    }
    if (line.kind==='line' || line.kind==='area') {
      ctx.beginPath(); ctx.moveTo(...aligned[0]);
      for (const p of aligned.slice(1)) ctx.lineTo(...p);
      if (line.kind==='line') ctx.stroke();
      else {
        ctx.lineTo(aligned.at(-1)[0],py(ymin)); ctx.lineTo(aligned[0][0],py(ymin)); ctx.closePath(); ctx.fill();
      }
    }
    if (line.kind==='dot' || line.markers) {
      for (const [x,y] of aligned) {
        ctx.beginPath();ctx.arc(x,y,line.kind==='dot'?4.1:2.7,0,2*Math.PI);ctx.fill();
      }
    }
  }
  for (const rule of plot.hLines||[]) {
    ctx.beginPath();ctx.setLineDash([5,4]);ctx.strokeStyle=rule.c;
    ctx.moveTo(left,py(rule.v));ctx.lineTo(w-right,py(rule.v));ctx.stroke();
  }
  ctx.restore();
}

function labInput(f) {
  const val=esc(f.value??'');
  if (f.type==='select') {
    return `<label>${esc(f.label)}<select name="${esc(f.id)}">${f.options.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>`;
  }
  if (f.type==='range') {
    return `<label><span class="control-label"><span>${esc(f.label)}</span><output data-output="${esc(f.id)}">${angka(f.value)}</output></span>
      <input type="range" name="${esc(f.id)}" value="${val}" min="${f.min}" max="${f.max}" step="${f.step}"></label>`;
  }
  return `<label>${esc(f.label)}<input type="${esc(f.type)}" name="${esc(f.id)}" value="${val}" ${f.type==='number'?`min="${f.min}" max="${f.max}" step="${f.step}" required`:'maxlength="2200"'}>
    ${f.help?`<small>${esc(f.help)}</small>`:''}</label>`;
}

function mountLab(root,id,{home=false}={}) {
  const spec=LAB[id];
  let active=spec.modes?.[0][0];
  const fields=()=>home ? [slider('m','Rata-rata (μ)',-3,3,.25,0),slider('s','Simpangan baku (σ)',.5,2.5,.25,1)] : spec.fields(active);
  let latest;
  root.innerHTML=`<section class="lab ${home?'home-lab':''}" aria-label="${esc(spec.judul)}">
    ${home?'<header class="lab-header"><h2>Distribusi normal</h2><a class="home-lab-link" href="#normal">Pelajari <i class="icon-arrow" aria-hidden="true"></i></a></header>':
      `<header class="lab-header"><h3>${esc(spec.judul)}</h3><span>${esc(spec.petunjuk)}</span></header>`}
    <div class="lab-grid"><div class="plot-column">
      <div class="plot"><canvas role="img" aria-label="${esc(spec.judul)}"></canvas></div><div class="legend"></div><div class="lab-table"></div>
    </div><div class="control-column">
      <form class="controls" novalidate>
        ${!home&&spec.modes?labInput(select('mode','Model',spec.modes)):''}
        ${(spec.shared||[]).map(labInput).join('')}
        <div class="controls mode-controls">${fields().map(labInput).join('')}</div>
      </form>
      <div class="result"><div class="result-status" role="status" aria-atomic="true"></div>
        ${home?'<details class="home-calculation"><summary>Lihat hitungan</summary><div class="result-equation"></div></details>':'<div class="result-equation"></div>'}
      </div>
    </div></div></section>`;
  const form=root.querySelector('form'), canvas=root.querySelector('canvas');
  const result=root.querySelector('.result'), tableWrap=root.querySelector('.lab-table'), legend=root.querySelector('.legend');
  const status=root.querySelector('.result-status'), equation=root.querySelector('.result-equation');
  const repaint=()=>drawPlot(canvas,latest?.chart,{dark:home});
  const resize=new ResizeObserver(repaint);
  resize.observe(canvas);
  function update() {
    const values={};
    const prevDetailsOpen=tableWrap.querySelector('details')?.open;
    try {
      for (const el of form.elements) {
        if (!el.name || el.tagName==='OUTPUT') continue;
        if (el.type==='number') {
          need(el.validity.valid && el.value!=='','Periksa “'+el.closest('label').childNodes[0].textContent.trim()+'”. Gunakan nilai dalam batas yang diberikan.');
          values[el.name]=el.valueAsNumber;
        } else if (el.type==='range') {
          values[el.name]=el.valueAsNumber;
          root.querySelector(`[data-output="${el.name}"]`).textContent=angka(values[el.name]);
        } else values[el.name]=el.type==='select-one' && Number.isFinite(Number(el.value)) ? Number(el.value) : el.value;
      }
      if (home) { values.a=-1; values.b=1; }
      latest=spec.calc(values,home?'normal':active);
      if (home) {
        const pdf=x=>pdfNormal((x-values.m)/values.s)/values.s;
        latest.chart.xDomain=[-8,8];
        latest.chart.yMax=.8;
        latest.chart.ticks=[-8,-4,0,4,8];
        latest.chart.series[0].color='#c9f47f59';
        latest.chart.series[1].color='#d8f5aa';
        latest.chart.series[1].thick=2.6;
        latest.chart.series[1].points=kurva(-8,8,pdf);
      }
      result.removeAttribute('data-error');
      status.innerHTML=home
        ? `<strong>${esc(persen(latest.probability,3))}</strong><span>Area arsiran · −1 ≤ X ≤ 1</span>`
        : `<strong>${esc(latest.jawab)}</strong>${latest.note?`<p>${esc(latest.note)}</p>`:''}`;
      equation.innerHTML=latest.equation?latest.equation+notationList(latest.notation):'';
      canvas.setAttribute('aria-label',spec.judul+'. '+latest.jawab+'. '+(latest.note||''));
      const names=(latest.chart?.series||[]).filter(s=>s.label && s.kind!=='bar');
      legend.innerHTML=names.length>1?names.map(s=>`<span><i style="background:${s.color}"></i>${esc(s.label)}</span>`).join(''):'';
      const t=latest.table;
      tableWrap.innerHTML=t?`<details ${prevDetailsOpen?'open':''}><summary>${esc(t.judul)}</summary>
        <table><thead><tr>${t.kolom.map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead>
        <tbody>${t.baris.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`:'';
    } catch (error) {
      latest=null;
      result.setAttribute('data-error','');
      status.textContent=error.message;
      equation.replaceChildren();
      canvas.setAttribute('aria-label','Grafik menunggu masukan yang valid.');
      tableWrap.replaceChildren();
      legend.replaceChildren();
    }
    repaint();
  }
  form.addEventListener('input',event=>{
    if (event.target.name==='mode') {
      active=event.target.value;
      form.querySelector('.mode-controls').innerHTML=fields().map(labInput).join('');
    }
    update();
  });
  form.addEventListener('submit',event=>event.preventDefault());
  update();
  return ()=>resize.disconnect();
}
