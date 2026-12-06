'use strict';

const UAS_PACKAGES = {
  '21': {name:'Paket 21 · Petani Padi Ngawi', lastRow:2481},
  '33': {name:'Paket 33 · Produsen Onde-Onde Mojokerto', lastRow:541}
};

const SHEET_FORMULA_SOURCES = [
  ['Daftar fungsi Google Sheets', 'https://support.google.com/docs/table/25273'],
  ['FILTER di Google Sheets', 'https://support.google.com/docs/answer/3093197'],
  ['FILTER di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/filter-function'],
  ['QUARTILE.EXC di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/quartile-exc-function'],
  ['SKEW di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/skew-function'],
  ['KURT di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/kurt-function'],
  ['T.INV.2T di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/t-inv-2t-function'],
  ['CONFIDENCE.T di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/confidence-t-function'],
  ['T.TEST di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/t-test-function'],
  ['FORECAST dan FORECAST.LINEAR di Microsoft Excel', 'https://support.microsoft.com/en-us/excel/functions/forecast-and-forecast-linear-functions']
];

function uasFormulaSections(packet) {
  const {lastRow}=UAS_PACKAGES[packet];
  const sample=col=>col+'$9:INDEX('+col+':'+col+',8+$R$19)';
  const popStatus='Populasi!$J$2:$J$'+lastRow;
  const popData='Populasi!$A$2:$G$'+lastRow;
  const [x,y1,y2,flag,d]=['E','F','G','J','K'].map(sample);
  return [
    {
      title:'Ukuran sampel dan undian responden',
      topics:[['pendugaan','Teori Pendugaan Statistik'],['sampling','Distribusi Sampel']],
      guidance:[
        'Isi R14–R18 menggunakan nilai yang sudah ditetapkan di R11–R13. Sel R16 menentukan jumlah responden yang dipilih.',
        'Di sheet Populasi, isi H2 dan salin sampai baris '+lastRow+'. Bekukan kolom H dengan Tempel khusus → Nilai saja. Isi I2 dan J2, lalu salin sampai baris yang sama.',
        'Saring status Terpilih dan salin A:G sebagai nilai ke Lembar Kerja!A9. Alternatifnya, gunakan FILTER setelah mengosongkan area sampel yang akan diisi. Di Excel yang belum mendukung FILTER, gunakan saringan manual. Periksa R19 sama dengan R16 sebelum lanjut.'
      ],
      rows:[
        ['R14','Nilai kritis Z untuk 95%', '=NORM.S.INV(1-(1-95%)/2)'],
        ['R15','Ukuran sampel Slovin (desimal)', '=$R$11/(1+$R$11*$R$12^2)'],
        ['R16','Ukuran sampel Slovin (ke atas)', '=ROUNDUP(R15,0)'],
        ['R17','Ukuran sampel Lind (desimal)', '=$R$13*(1-$R$13)*($R$14/$R$12)^2'],
        ['R18','Ukuran sampel Lind (ke atas)', '=ROUNDUP(R17,0)'],
        ['Populasi!H2','Angka acak', '=RAND()'],
        ['Populasi!I2','Peringkat angka acak', '=RANK(H2,$H$2:$H$'+lastRow+')'],
        ['Populasi!J2','Status pemilihan', '=IF(I2<=\'Lembar Kerja\'!$R$16,"Terpilih","")'],
        ['R19','Jumlah responden terpilih', '=COUNTIF('+popStatus+',"Terpilih")'],
        ['A9','Salin baris terpilih (opsional)', '=FILTER('+popData+','+popStatus+'="Terpilih")',
          '=FILTER('+popData+','+popStatus+'="Terpilih","")']
      ]
    },
    {
      title:'Statistik deskriptif X, Y1, dan Y2',
      topics:[['pemusatan','Ukuran Pemusatan'],['penyebaran','Ukuran Penyebaran']],
      guidance:[
        'Masukkan rumus di kolom R untuk X, lalu salin mendatar ke S dan T untuk Y1 serta Y2. Rumus memakai jumlah responden pada R19 untuk menemukan baris terakhir.',
        'Gunakan QUARTILE.EXC agar konvensi kuartil sesuai paket. Pada CV, gunakan rasio s dibagi rata-rata. Format persen pada lembar kerja sudah mengubah cara angka itu ditampilkan.'
      ],
      rows:[
        ['R23','Jumlah data', '=COUNT('+x+')'],
        ['R24','Rata-rata', '=AVERAGE('+x+')'],
        ['R25','Median', '=MEDIAN('+x+')'],
        ['R26','Simpangan baku sampel', '=STDEV.S('+x+')'],
        ['R27','Minimum', '=MIN('+x+')'],
        ['R28','Maksimum', '=MAX('+x+')'],
        ['R29','Kuartil pertama', '=QUARTILE.EXC('+x+',1)'],
        ['R30','Kuartil ketiga', '=QUARTILE.EXC('+x+',3)'],
        ['R31','Koefisien variasi', '=R26/R24'],
        ['R32','Kemencengan', '=SKEW('+x+')'],
        ['R33','Excess kurtosis', '=KURT('+x+')']
      ]
    },
    {
      title:'Skor Z, pencilan, dan selisih tiap pasangan',
      topics:[['penyebaran','Ukuran Penyebaran'],['normal','Distribusi Probabilitas Normal']],
      guidance:[
        'Isi R37 dan R38 terlebih dahulu. Gunakan ambang yang sudah ada di R39. Salin rumus H9:K9 ke bawah hingga baris responden terakhir.',
        'Skor Z manual dan STANDARDIZE seharusnya sama hingga selisih pembulatan. Ambang pencilan R39 dan nilai kritis normal R41 dipakai untuk tujuan berbeda. Contoh di bawah memakai teks “Outlier” untuk status yang dihitung di R40.'
      ],
      rows:[
        ['R37','Rata-rata X', '=AVERAGE('+x+')'],
        ['R38','Simpangan baku X', '=STDEV.S('+x+')'],
        ['H9','Skor Z manual', '=IF(ISNUMBER(E9),(E9-$R$37)/$R$38,"")'],
        ['I9','Skor Z dengan STANDARDIZE', '=IF(ISNUMBER(E9),STANDARDIZE(E9,$R$37,$R$38),"")'],
        ['J9','Tandai pencilan', '=IF(ISNUMBER(I9),IF(ABS(I9)>$R$39,"Outlier","Normal"),"")'],
        ['K9','Selisih sesudah dikurangi sebelum', '=IF(COUNT(F9:G9)=2,G9-F9,"")'],
        ['R40','Jumlah pencilan', '=COUNTIF('+flag+',"Outlier")'],
        ['R41','Nilai kritis Z 95% dua sisi', '=NORM.S.INV(1-(1-95%)/2)']
      ]
    },
    {
      title:'Interval keyakinan 95% untuk rata-rata Y2',
      topics:[['pendugaan','Teori Pendugaan Statistik']],
      guidance:[
        'Gunakan Y2 di kolom G. Biarkan α di R48 sesuai paket. Margin manual di R50 dan margin dari CONFIDENCE.T di R51 seharusnya sama hingga selisih pembulatan.'
      ],
      rows:[
        ['R45','Jumlah data', '=COUNT('+y2+')'],
        ['R46','Rata-rata Y2', '=AVERAGE('+y2+')'],
        ['R47','Simpangan baku Y2', '=STDEV.S('+y2+')'],
        ['R49','Nilai kritis t dua sisi', '=T.INV.2T(R48,R45-1)'],
        ['R50','Margin galat manual', '=R49*R47/SQRT(R45)'],
        ['R51','Margin galat dengan fungsi', '=CONFIDENCE.T(R48,R47,R45)'],
        ['R52','Batas bawah', '=R46-R50'],
        ['R53','Batas atas', '=R46+R50']
      ]
    },
    {
      title:'Uji t berpasangan',
      topics:[['uji-t','Pengujian Hipotesis Sampel Kecil']],
      guidance:[
        'Gunakan selisih Y2−Y1 di K. Pastikan kedua kolom berisi unit yang sama dengan urutan yang sama sebelum membandingkan R63 dengan R64. T.TEST memakai 2 untuk dua sisi dan 1 untuk pasangan.',
        'Keputusan memakai nilai p dari R63 dan taraf nyata R60. Pertahankan angka presisi penuh untuk keputusan, lalu gunakan format sel untuk tampilan.'
      ],
      rows:[
        ['R57','Jumlah pasangan', '=COUNT('+d+')'],
        ['R58','Rata-rata selisih', '=AVERAGE('+d+')'],
        ['R59','Simpangan baku selisih', '=STDEV.S('+d+')'],
        ['R61','Statistik t manual', '=R58/(R59/SQRT(R57))'],
        ['R62','Nilai kritis t dua sisi', '=T.INV.2T(R60,R57-1)'],
        ['R63','Nilai p dari t manual', '=T.DIST.2T(ABS(R61),R57-1)'],
        ['R64','Nilai p dari dua kolom data', '=T.TEST('+y2+','+y1+',2,1)'],
        ['R65','Keputusan uji', '=IF(R63<=R60,"Tolak H0","Tidak tolak H0")']
      ]
    },
    {
      title:'Korelasi dan regresi linear X terhadap Y2',
      topics:[['regresi','Regresi dan Korelasi']],
      guidance:[
        'Pasangkan X dari kolom E dengan Y2 dari kolom G. Pada SLOPE, INTERCEPT, RSQ, dan FORECAST, masukkan rentang Y2 sebelum X. Hasil FORECAST di R77 seharusnya sama dengan perhitungan manual a + bX di R78.',
        'Interpretasikan R² sebagai bagian variasi Y2 yang dijelaskan model linear pada sampel. Periksa desain penelitian sebelum membuat kesimpulan sebab-akibat.'
      ],
      rows:[
        ['R69','Jumlah data', '=COUNT('+x+')'],
        ['R70','Korelasi Pearson', '=CORREL('+x+','+y2+')'],
        ['R71','Statistik t untuk korelasi', '=R70*SQRT(R69-2)/SQRT(1-R70^2)'],
        ['R72','Nilai p dua sisi', '=T.DIST.2T(ABS(R71),R69-2)'],
        ['R73','Kemiringan (b)', '=SLOPE('+y2+','+x+')'],
        ['R74','Intersep (a)', '=INTERCEPT('+y2+','+x+')'],
        ['R75','Koefisien determinasi (R²)', '=RSQ('+y2+','+x+')'],
        ['R77','Prediksi pada X di R76', '=FORECAST(R76,'+y2+','+x+')'],
        ['R78','Cek manual prediksi', '=R74+R73*R76']
      ]
    },
    {
      title:'Tren UMK dan ramalan tahun 2027',
      topics:[['peramalan','Deret Berkala dan Peramalan']],
      guidance:[
        'Gunakan UMK di O9:O19 sebagai Y dan indeks waktu di N9:N19 sebagai X. R85 berisi indeks 2027 yang sudah ditetapkan, yaitu 12.',
        'Gunakan FORECAST pada sel yang meminta fungsi itu. Bandingkan hasilnya dengan intersep ditambah hasil kali kemiringan dan indeks 2027.'
      ],
      rows:[
        ['R82','Kemiringan tren', '=SLOPE($O$9:$O$19,$N$9:$N$19)'],
        ['R83','Intersep tren', '=INTERCEPT($O$9:$O$19,$N$9:$N$19)'],
        ['R84','Koefisien determinasi tren', '=RSQ($O$9:$O$19,$N$9:$N$19)'],
        ['R86','Ramalan UMK 2027', '=FORECAST(R85,$O$9:$O$19,$N$9:$N$19)'],
        ['Cek manual','Cek ramalan dari garis tren', '=R83+R82*R85']
      ]
    }
  ];
}

const CHAPTER_SHEET_FORMULAS = {
  pengertian:{
    guidance:'Kolom A berisi kategori dan kolom B berisi pengamatan numerik. D2 berisi kategori yang ingin dihitung.',
    rows:[
      ['','Hitung sel berisi data', '=COUNTA(A2:A21)'],
      ['','Hitung pengamatan numerik', '=COUNT(B2:B21)'],
      ['','Hitung sel kosong', '=COUNTBLANK(B2:B21)'],
      ['','Hitung kategori yang sama dengan D2', '=COUNTIF($A$2:$A$21,D2)']
    ]
  },
  penyajian:{
    guidance:'Kolom A berisi data numerik. C2 dan D2 adalah batas bawah dan batas atas kelas. Letakkan hitungan tiap kelas pada E2:E6 untuk menghitung frekuensi relatif dan kumulatif.',
    rows:[
      ['','Frekuensi kelas dengan batas atas terbuka', '=COUNTIFS($A$2:$A$21,">="&C2,$A$2:$A$21,"<"&D2)'],
      ['','Frekuensi relatif kelas', '=E2/SUM($E$2:$E$6)'],
      ['','Frekuensi kumulatif hingga kelas berjalan', '=SUM($E$2:E2)'],
      ['','Tabel frekuensi dengan batas atas inklusif di D2:D6', '=FREQUENCY(A2:A21,D2:D6)']
    ]
  },
  pemusatan:{
    guidance:'Kolom A berisi nilai numerik. Bila memakai rata-rata tertimbang, kolom B memuat bobot pada baris yang sama.',
    rows:[
      ['','Rata-rata hitung', '=AVERAGE(A2:A21)'],
      ['','Median', '=MEDIAN(A2:A21)'],
      ['','Modus tunggal', '=MODE(A2:A21)'],
      ['','Rata-rata tertimbang', '=SUMPRODUCT(A2:A21,B2:B21)/SUM(B2:B21)'],
      ['','Rata-rata geometrik data positif', '=GEOMEAN(A2:A21)'],
      ['','Persentil ke-80 inklusif', '=PERCENTILE.INC(A2:A21,80%)'],
      ['','Kuartil pertama eksklusif', '=QUARTILE.EXC(A2:A21,1)'],
      ['','Kuartil ketiga eksklusif', '=QUARTILE.EXC(A2:A21,3)']
    ]
  },
  penyebaran:{
    guidance:'A2:A21 berisi data numerik. Untuk skor standar, mulai di baris pertama dan salin ke bawah. Gunakan format persen untuk koefisien variasi.',
    rows:[
      ['','Rentang', '=MAX(A2:A21)-MIN(A2:A21)'],
      ['','Rentang antarkuartil eksklusif', '=QUARTILE.EXC(A2:A21,3)-QUARTILE.EXC(A2:A21,1)'],
      ['','Varians sampel', '=VAR.S(A2:A21)'],
      ['','Varians populasi', '=VAR.P(A2:A21)'],
      ['','Simpangan baku sampel', '=STDEV.S(A2:A21)'],
      ['','Koefisien variasi', '=STDEV.S(A2:A21)/AVERAGE(A2:A21)'],
      ['','Kemencengan sampel', '=SKEW(A2:A21)'],
      ['','Excess kurtosis sampel', '=KURT(A2:A21)'],
      ['','Skor Z pengamatan pertama', '=STANDARDIZE(A2,AVERAGE($A$2:$A$21),STDEV.S($A$2:$A$21))'],
      ['','Tanda pencilan dari skor di C2 dan ambang di E2', '=IF(ABS(C2)>$E$2,"Outlier","Normal")']
    ]
  },
  indeks:{
    guidance:'Untuk banyak barang, A memuat harga dasar, B harga kini, C kuantitas dasar, dan D kuantitas kini. Untuk Fisher, masukkan hasil Laspeyres dan Paasche pada F2 dan F3.',
    rows:[
      ['','Indeks harga satu barang', '=100*B2/A2'],
      ['','Indeks harga Laspeyres', '=100*SUMPRODUCT(B2:B9,C2:C9)/SUMPRODUCT(A2:A9,C2:C9)'],
      ['','Indeks harga Paasche', '=100*SUMPRODUCT(B2:B9,D2:D9)/SUMPRODUCT(A2:A9,D2:D9)'],
      ['','Indeks Fisher', '=SQRT(F2*F3)'],
      ['','Indeks kuantitas Laspeyres', '=100*SUMPRODUCT(A2:A9,D2:D9)/SUMPRODUCT(A2:A9,C2:C9)'],
      ['','Indeks kuantitas Paasche', '=100*SUMPRODUCT(B2:B9,D2:D9)/SUMPRODUCT(B2:B9,C2:C9)'],
      ['','Indeks nilai', '=100*SUMPRODUCT(B2:B9,D2:D9)/SUMPRODUCT(A2:A9,C2:C9)'],
      ['','Indeks rantai dari faktor perubahan di H2:H9', '=100*PRODUCT(H2:H9)'],
      ['','Upah nyata, nominal di J2 dan IHK di K2', '=J2/(K2/100)']
    ]
  },
  peramalan:{
    guidance:'Kolom A berisi waktu dan B nilai aktual. E2 adalah waktu yang ingin diramal. Untuk evaluasi, isi C2:C13 dengan ramalan pada periode yang sepadan dan lengkap.',
    rows:[
      ['','Rata-rata bergerak tiga periode terakhir', '=AVERAGE(B11:B13)'],
      ['','Kemiringan tren', '=SLOPE(B2:B13,A2:A13)'],
      ['','Intersep tren', '=INTERCEPT(B2:B13,A2:A13)'],
      ['','R² tren', '=RSQ(B2:B13,A2:A13)'],
      ['','Ramalan linear pada E2', '=FORECAST(E2,B2:B13,A2:A13)', '=FORECAST.LINEAR(E2,B2:B13,A2:A13)'],
      ['','Galat absolut rata-rata (MAE)', '=SUMPRODUCT(ABS(B2:B13-C2:C13))/COUNT(B2:B13)'],
      ['','Akar galat kuadrat rata-rata (RMSE)', '=SQRT(SUMXMY2(B2:B13,C2:C13)/COUNT(B2:B13))']
    ]
  },
  probabilitas:{
    guidance:'Dari data kategori A dan B, E2 adalah label kejadian di A dan F2 adalah label syarat di B. H2 memuat jumlah objek dan I2 jumlah yang dipilih.',
    rows:[
      ['','Peluang empiris A', '=COUNTIF(A2:A101,E2)/COUNTA(A2:A101)'],
      ['','Peluang empiris A dengan syarat B', '=COUNTIFS(A2:A101,E2,B2:B101,F2)/COUNTIF(B2:B101,F2)'],
      ['','Kombinasi', '=COMBIN(H2,I2)'],
      ['','Permutasi', '=PERMUT(H2,I2)']
    ]
  },
  diskrit:{
    guidance:'B2 berisi hitungan k. C2 dan D2 adalah jumlah percobaan dan peluang sukses binomial. E2 adalah λ Poisson. Untuk hipergeometrik, gunakan C2 sebagai ukuran sampel, F2 sebagai banyak sukses dalam populasi, dan G2 sebagai ukuran populasi.',
    rows:[
      ['','Binomial tepat k', '=BINOM.DIST(B2,C2,D2,FALSE)'],
      ['','Binomial paling banyak k', '=BINOM.DIST(B2,C2,D2,TRUE)'],
      ['','Poisson tepat k', '=POISSON.DIST(B2,E2,FALSE)'],
      ['','Poisson paling banyak k', '=POISSON.DIST(B2,E2,TRUE)'],
      ['','Hipergeometrik tepat k', '=HYPGEOM.DIST(B2,C2,F2,G2)', '=HYPGEOM.DIST(B2,C2,F2,G2,FALSE)']
    ]
  },
  normal:{
    guidance:'A2 berisi nilai atau batas bawah dan B2 batas atas. D2 adalah mean, E2 simpangan baku, dan F2 peluang kumulatif di kiri.',
    rows:[
      ['','Skor Z untuk nilai A2', '=STANDARDIZE(A2,D2,E2)'],
      ['','Peluang normal hingga A2', '=NORM.DIST(A2,D2,E2,TRUE)'],
      ['','Peluang antara A2 dan B2', '=NORM.DIST(B2,D2,E2,TRUE)-NORM.DIST(A2,D2,E2,TRUE)'],
      ['','Kumulatif normal baku untuk skor di A2', '=NORM.S.DIST(A2)', '=NORM.S.DIST(A2,TRUE)'],
      ['','Skor kritis normal baku', '=NORM.S.INV(F2)'],
      ['','Persentil pada skala asal', '=NORM.INV(F2,D2,E2)']
    ]
  },
  keputusan:{
    guidance:'B2:D2 adalah hasil untuk tiga keadaan pada satu alternatif. B1:D1 memuat peluang ketiga keadaan dan jumlahnya harus satu.',
    rows:[
      ['','Nilai harapan alternatif', '=SUMPRODUCT(B2:D2,$B$1:$D$1)'],
      ['','Hasil terburuk untuk maximin', '=MIN(B2:D2)'],
      ['','Hasil terbaik untuk maximax', '=MAX(B2:D2)'],
      ['','Skor Laplace dengan bobot setara', '=AVERAGE(B2:D2)']
    ]
  },
  sampling:{
    guidance:'Jika B2 adalah angka acak unit pertama, isi dan bekukan seluruh B2:B101 sebelum membuat peringkat. H2, I2, dan J2 memuat ukuran populasi, ukuran sampel, dan simpangan baku populasi.',
    rows:[
      ['','Angka acak per unit', '=RAND()'],
      ['','Peringkat angka acak', '=RANK(B2,$B$2:$B$101)'],
      ['','Galat standar rata-rata', '=J2/SQRT(I2)'],
      ['','Koreksi populasi terbatas', '=SQRT((H2-I2)/(H2-1))']
    ]
  },
  pendugaan:{
    guidance:'Untuk interval mean, B2 memuat α, C2 mean sampel, D2 simpangan baku sampel, dan E2 jumlah data. Untuk ukuran sampel, F2 adalah skor Z positif, G2 margin galat proporsi, H2 proporsi dugaan, dan I2 ukuran populasi.',
    rows:[
      ['','Nilai kritis t dua sisi', '=T.INV.2T(B2,E2-1)'],
      ['','Margin galat interval t', '=CONFIDENCE.T(B2,D2,E2)'],
      ['','Batas bawah interval t', '=C2-CONFIDENCE.T(B2,D2,E2)'],
      ['','Batas atas interval t', '=C2+CONFIDENCE.T(B2,D2,E2)'],
      ['','Ukuran sampel proporsi (Lind)', '=ROUNDUP(H2*(1-H2)*(F2/G2)^2,0)'],
      ['','Ukuran sampel Slovin sesuai contoh latihan', '=ROUNDUP(I2/(1+I2*G2^2),0)']
    ]
  },
  'uji-z':{
    guidance:'B2 berisi statistik Z hasil perhitungan. Untuk satu mean, D2 adalah mean sampel, E2 mean nol, F2 simpangan baku populasi, dan G2 ukuran sampel.',
    rows:[
      ['','Statistik Z satu mean', '=(D2-E2)/(F2/SQRT(G2))'],
      ['','Nilai p sisi kiri', '=NORM.DIST(B2,0,1,TRUE)'],
      ['','Nilai p sisi kanan', '=NORM.DIST(-B2,0,1,TRUE)'],
      ['','Nilai p dua sisi', '=2*NORM.DIST(-ABS(B2),0,1,TRUE)']
    ]
  },
  'uji-t':{
    guidance:'A dan B berisi data sebelum dan sesudah. Untuk uji berpasangan, pertahankan pasangan pada baris yang sama. D2 adalah t hitung bertanda, E2 derajat bebas, dan F2 taraf nyata.',
    rows:[
      ['','Selisih pasangan pertama', '=B2-A2'],
      ['','Nilai kritis t dua sisi', '=T.INV.2T(F2,E2)'],
      ['','Nilai p dua sisi dari t hitung', '=T.DIST.2T(ABS(D2),E2)'],
      ['','Uji t dua sisi berpasangan', '=T.TEST(B2:B21,A2:A21,2,1)'],
      ['','Uji t dua sisi independen (Welch)', '=T.TEST(B2:B21,A2:A21,2,3)']
    ]
  },
  regresi:{
    guidance:'Kolom A berisi X dan B berisi Y. E2 berisi X yang ingin diprediksi. Untuk menguji korelasi secara manual, isi F2 dengan r dan G2 dengan jumlah pasangan lengkap.',
    rows:[
      ['','Korelasi Pearson', '=CORREL(A2:A21,B2:B21)'],
      ['','Kemiringan regresi', '=SLOPE(B2:B21,A2:A21)'],
      ['','Intersep regresi', '=INTERCEPT(B2:B21,A2:A21)'],
      ['','Koefisien determinasi', '=RSQ(B2:B21,A2:A21)'],
      ['','Prediksi untuk E2', '=FORECAST(E2,B2:B21,A2:A21)', '=FORECAST.LINEAR(E2,B2:B21,A2:A21)'],
      ['','Statistik t untuk korelasi', '=F2*SQRT(G2-2)/SQRT(1-F2^2)']
    ]
  },
  'chi-kuadrat':{
    guidance:'B2:D4 memuat hitungan observasi. F2:H4 memuat hitungan harapan untuk sel yang sepadan. J2 memuat derajat bebas.',
    rows:[
      ['','Statistik khi-kuadrat Pearson', '=SUMPRODUCT((B2:D4-F2:H4)^2/F2:H4)'],
      ['','Nilai p dari pasangan tabel', '=CHISQ.TEST(B2:D4,F2:H4)'],
      ['','Nilai p ekor kanan dari statistik di I2', '=CHISQ.DIST.RT(I2,J2)']
    ]
  }
};

const sheetsPlatforms=[['sheets','Google Sheets'],['excel','Microsoft Excel']];
const sheetsSeparators=[[';', 'Titik koma (;)'],[',', 'Koma (,)']];
const sheetPreferenceKey='statistika-platform-rumus-v1';

function preferredSheetSettings() {
  const defaults={platform:'sheets', separator:';', packet:'21'};
  try {
    const saved=JSON.parse(localStorage.getItem(sheetPreferenceKey)||'{}');
    if (sheetsPlatforms.some(([key])=>key===saved.platform)) defaults.platform=saved.platform;
    if (sheetsSeparators.some(([key])=>key===saved.separator)) defaults.separator=saved.separator;
    if (Object.hasOwn(UAS_PACKAGES,saved.packet)) defaults.packet=saved.packet;
  } catch {}
  return defaults;
}

function worksheetFormula(row,{platform,separator}) {
  const formula=platform==='excel' && row[3] ? row[3] : row[2];
  return separator === ',' ? formula : formula.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,separator);
}

function worksheetSelect(id,label,choices,current) {
  return '<label><span>'+esc(label)+'</span><select data-formula-control="'+esc(id)+'">'+
    choices.map(([value,text])=>'<option value="'+esc(value)+'"'+(value===current?' selected':'')+'>'+esc(text)+'</option>').join('')+
    '</select></label>';
}

function worksheetTable(rows,settings,sequence) {
  return '<div class="worksheet-table"><table class="worksheet-grid" role="table"><thead role="rowgroup"><tr role="row">'+
    '<th scope="col" role="columnheader">'+(sequence?'Sel dan perhitungan':'Perhitungan')+'</th><th scope="col" role="columnheader">Rumus</th></tr></thead><tbody role="rowgroup">'+
    rows.map(row=>'<tr role="row">'+
      '<th scope="row" role="rowheader"><div class="worksheet-row-label">'+(sequence?'<span class="worksheet-cell">'+esc(row[0])+'</span>':'')+
      '<span>'+esc(row[1])+'</span></div></th><td role="cell"><div class="worksheet-code"><code>'+esc(worksheetFormula(row,settings))+'</code>'+
      '<button type="button" data-copy-formula aria-label="'+esc('Salin rumus '+(sequence?row[0]+' '+row[1]:row[1]))+'">Salin</button>'+
      '<span class="copy-instructions" hidden>Pilih teks rumus, lalu salin.</span></div></td></tr>').join('')+
    '</tbody></table></div>';
}

async function copyWorksheetFormula(code) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code.textContent);
      return true;
    }
  } catch {}
  const selection=window.getSelection();
  if (!selection) return false;
  const range=document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {}
  return false;
}

function mountWorksheet(root,{chapterId}={}) {
  const settings=preferredSheetSettings();
  const sequence=!chapterId;
  const chapterFormulas=CHAPTER_SHEET_FORMULAS[chapterId];
  const shortTitles=['Sampel','Deskriptif','Skor Z','Interval','Uji t','Regresi','Tren'];
  let stepIndex=0;
  const timers=new WeakMap();
  root.innerHTML='<div class="worksheet-config"><div class="worksheet-controls">'+
    (sequence?worksheetSelect('packet','Paket latihan',Object.entries(UAS_PACKAGES).map(([id,v])=>[id,v.name]),settings.packet):'')+
    worksheetSelect('platform','Aplikasi',sheetsPlatforms,settings.platform)+
    worksheetSelect('separator','Pemisah argumen',sheetsSeparators,settings.separator)+
    '</div><p class="worksheet-note">Sesuaikan pemisah argumen dengan setelan lembar kerja. Nama fungsi ditulis dalam bahasa Inggris.</p></div>'+
    (sequence?'<nav class="worksheet-step-menu" aria-label="Langkah Praktik UAS">'+shortTitles.map((title,i)=>
      '<button type="button" data-worksheet-step="'+i+'" aria-controls="uas-step-'+(i+1)+'"'+
      (i===0?' aria-current="step"':'')+'><span>'+(i+1)+'</span> '+esc(title)+'</button>').join('')+'</nav>'+
      '<p class="worksheet-guide">Alamat sel mengacu ke tab <strong>Lembar Kerja</strong>, kecuali yang ditandai <strong>Populasi</strong>. Gunakan nilai yang tertera pada sel parameter abu-abu.</p>':'')+
    '<p class="visually-hidden worksheet-feedback" role="status"></p><div class="worksheet-content"></div>';
  const content=root.querySelector('.worksheet-content');
  const status=root.querySelector('.worksheet-feedback');
  const stepButtons=[...root.querySelectorAll('[data-worksheet-step]')];

  function activateStep(i) {
    stepButtons[stepIndex]?.removeAttribute('aria-current');
    stepIndex=i;
    const active=stepButtons[i];
    if (!active) return;
    active.setAttribute('aria-current','step');
    const menu=active.parentElement;
    if (menu && (active.offsetLeft<menu.scrollLeft || active.offsetLeft+active.offsetWidth>menu.scrollLeft+menu.clientWidth))
      menu.scrollLeft=Math.max(0,active.offsetLeft-4);
  }

  function display() {
    if (!sequence) {
      content.innerHTML='<p class="worksheet-guide">'+esc(chapterFormulas.guidance)+'</p>'+
        worksheetTable(chapterFormulas.rows,settings,false);
      return;
    }
    const openSections=[...content.querySelectorAll('details[data-step]')].map(el=>el.open);
    content.innerHTML=uasFormulaSections(settings.packet).map((step,i)=>
      '<details class="worksheet-step jump-target" id="uas-step-'+(i+1)+'" data-step="'+(i+1)+'"'+((openSections[i]??i===0)?' open':'')+
      '><summary><span class="worksheet-step-number">'+(i+1)+'</span><span>'+esc(step.title)+'</span>'+
      '<i class="icon-chevron" aria-hidden="true"></i></summary>'+
      '<div class="worksheet-step-body"><ul class="worksheet-instructions">'+step.guidance.map(line=>
        '<li>'+esc(line)+'</li>').join('')+'</ul>'+worksheetTable(step.rows,settings,true)+
      '<p class="worksheet-topics">Materi terkait '+step.topics.map(([id,title])=>
        '<a class="inline-link" href="#'+esc(id)+'">'+esc(title)+'</a>').join(' · ')+'</p></div></details>').join('');
  }

  root.addEventListener('change',event=>{
    const key=event.target.dataset.formulaControl;
    if (!Object.hasOwn(settings,key)) return;
    settings[key]=event.target.value;
    try { localStorage.setItem(sheetPreferenceKey,JSON.stringify(settings)); } catch {}
    status.textContent='';
    display();
  });
  root.addEventListener('click',async event=>{
    const jump=event.target.closest('[data-worksheet-step]');
    if (jump) {
      const i=Number(jump.dataset.worksheetStep);
      const step=content.querySelector('#uas-step-'+(i+1));
      if (step) {
        activateStep(i);
        step.open=true;
        step.scrollIntoView({block:'start'});
        step.querySelector('summary').focus({preventScroll:true});
      }
      return;
    }
    const summary=event.target.closest('.worksheet-step > summary');
    if (summary && !summary.parentElement.open) activateStep(Number(summary.parentElement.dataset.step)-1);
    const button=event.target.closest('[data-copy-formula]');
    if (!button) return;
    const code=button.previousElementSibling;
    const hint=button.nextElementSibling;
    clearTimeout(timers.get(button));
    const copied=await copyWorksheetFormula(code);
    if (!root.contains(button)) return;
    status.textContent=copied?'Rumus disalin.':'Pilih teks rumus, lalu salin.';
    button.textContent=copied?'Disalin':'Salin manual';
    button.dataset.copyState=copied?'done':'manual';
    hint.hidden=copied;
    timers.set(button,setTimeout(()=>{
      button.textContent='Salin';
      delete button.dataset.copyState;
    },2200));
  });
  display();
}
