'use strict';

const jumlah = data => data.reduce((a,b) => a+b,0);
const rata = data => jumlah(data)/data.length;
const varians = (data, sampel = true) => {
  const tengah = rata(data);
  return jumlah(data.map(nilai => (nilai-tengah)**2))/(data.length-Number(sampel));
};
const persentil = (data, p, eksklusif = false) => {
  const urut = [...data].sort((a,b) => a-b);
  const posisi = eksklusif ? (urut.length+1)*p-1 : (urut.length-1)*p;
  if (posisi<0 || posisi>urut.length-1) return NaN;
  const bawah = Math.floor(posisi);
  return urut[bawah]+(urut[Math.ceil(posisi)]-urut[bawah])*(posisi-bawah);
};
function momenSpreadsheet(z) {
  const n=z.length;
  const skew=n>=3 ? n*jumlah(z.map(v=>v**3))/((n-1)*(n-2)) : NaN;
  const kurt=n>=4 ? (n*(n+1)*jumlah(z.map(v=>v**4))-3*(n-1)**3)/((n-1)*(n-2)*(n-3)) : NaN;
  return {skew,kurt};
}
const angka = (x, digit = 3) => Number.isFinite(x) ?
  new Intl.NumberFormat('id-ID',{maximumFractionDigits:digit}).format(Math.abs(x)<1e-12 ? 0 : x) : '—';
const persen = (x, digit = 2) => angka(100*x,digit)+'%';
const urutRentang = (awal, akhir) => Array.from({length:Math.max(0,akhir-awal+1)},(_,i) => awal+i);

function logKombinasi(n,k) {
  if (k<0 || k>n) return -Infinity;
  const kecil = Math.min(k,n-k);
  let hasil = 0;
  for (let i=1; i<=kecil; i++) hasil += Math.log((n-kecil+i)/i);
  return hasil;
}
const kombinasi = (n,k) => Math.round(Math.exp(logKombinasi(n,k)));
function binomial(n,p,k) {
  if (k<0 || k>n) return 0;
  if (p===0) return Number(k===0);
  if (p===1) return Number(k===n);
  return Math.exp(logKombinasi(n,k)+k*Math.log(p)+(n-k)*Math.log1p(-p));
}
function poisson(lambda,k) {
  if (k<0) return 0;
  if (lambda===0) return Number(k===0);
  return Math.exp(-lambda+k*Math.log(lambda)-logGamma(k+1));
}
function hiper(N,K,n,k) {
  return Math.exp(logKombinasi(K,k)+logKombinasi(N-K,n-k)-logKombinasi(N,n));
}
const pdfNormal = z => Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
function ekorNormal(z) {
  if (z===0) return 0.5;
  const x = Math.abs(z);
  const t = 1/(1+0.2316419*x);
  const hasil = pdfNormal(x)*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+1.330274429*t))));
  return z >= 0 ? hasil : 1-hasil;
}
const cdfNormal = z => z === 0 ? 0.5 : z < 0 ? ekorNormal(-z) : 1-ekorNormal(z);

function invers(cdf, peluang, bawah=-15, atas=15) {
  while (cdf(bawah)>peluang) bawah *= 2;
  while (cdf(atas)<peluang) atas *= 2;
  for (let i=0;i<60;i++) {
    const titik=(bawah+atas)/2;
    if (cdf(titik)<peluang) bawah=titik;
    else atas=titik;
  }
  return (bawah+atas)/2;
}

function logGamma(z) {
  const koef = [676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,
    12.507343278686905,-0.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
  if (z<0.5) return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);
  z -= 1;
  const a = koef.reduce((nilai,c,i) => nilai+c/(z+i+1),0.9999999999998099);
  const t = z+7.5;
  return 0.5*Math.log(2*Math.PI)+(z+0.5)*Math.log(t)-t+Math.log(a);
}
function pecahanBeta(a,b,x) {
  const kecil=1e-30;
  const normalisasi=z => Math.abs(z)<kecil ? (z<0 ? -kecil : kecil) : z;
  let c=1;
  let d=1/normalisasi(1-(a+b)*x/(a+1));
  let hasil=d;
  for (let m=1;m<=240;m++) {
    const m2=2*m;
    let v=m*(b-m)*x/((a+m2-1)*(a+m2));
    d=1/normalisasi(1+v*d);
    c=normalisasi(1+v/c);
    hasil*=d*c;
    v=-(a+m)*(a+b+m)*x/((a+m2)*(a+m2+1));
    d=1/normalisasi(1+v*d);
    c=normalisasi(1+v/c);
    const faktor=d*c;
    hasil*=faktor;
    if (Math.abs(faktor-1)<1e-13) break;
  }
  return hasil;
}
function betaReguler(x,a,b) {
  if (x<=0) return 0;
  if (x>=1) return 1;
  const depan=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x));
  if (x<(a+1)/(a+b+2)) return depan*pecahanBeta(a,b,x)/a;
  return 1-depan*pecahanBeta(b,a,1-x)/b;
}
function ekorT(t,df) {
  if (t===0) return 0.5;
  const sisi=0.5*betaReguler(df/(df+t*t),df/2,0.5);
  return t>=0 ? sisi : 1-sisi;
}
const cdfT = (t,df) => t<0 ? ekorT(-t,df) : 1-ekorT(t,df);
function pdfT(t,df) {
  return Math.exp(logGamma((df+1)/2)-logGamma(df/2)-Math.log(df*Math.PI)/2-((df+1)/2)*Math.log1p(t*t/df));
}
function gammaEkor(a,x) {
  if (x<=0) return 1;
  const depan=Math.exp(-x+a*Math.log(x)-logGamma(a));
  if (x<a+1) {
    let suku=1/a;
    let seri=suku;
    for (let i=1;i<=1500;i++) {
      suku*=x/(a+i);
      seri+=suku;
      if (suku<seri*1e-13) break;
    }
    return 1-depan*seri;
  }
  let basis=x+1-a;
  let c=1e30;
  let d=1/basis;
  let hasil=d;
  for (let i=1;i<=1500;i++) {
    const koef=-i*(i-a);
    basis+=2;
    d=1/(basis+koef*d);
    c=basis+koef/c;
    const faktor=c*d;
    hasil*=faktor;
    if (Math.abs(faktor-1)<1e-13) break;
  }
  return depan*hasil;
}
const ekorChi = (x,df) => gammaEkor(df/2,x/2);
const pdfChi = (x,df) => x<=0 ? 0 : Math.exp((df/2-1)*Math.log(x)-x/2-(df/2)*Math.log(2)-logGamma(df/2));

function garisOLS(x,y) {
  const mx=rata(x), my=rata(y);
  const xx=jumlah(x.map(v=>(v-mx)**2));
  const yy=jumlah(y.map(v=>(v-my)**2));
  const xy=jumlah(x.map((v,i)=>(v-mx)*(y[i]-my)));
  if (!xx) throw new Error('Variasi pada data X diperlukan untuk menghitung garis.');
  const b=xy/xx;
  const a=my-b*mx;
  const sse=jumlah(x.map((v,i)=>(y[i]-(a+b*v))**2));
  return {a,b,xx,yy,sse,r:yy ? Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))) : NaN};
}
