'use strict';

const distribusiTeX=String.raw;
const DISTRIBUSI_NOTASI={
  Z:[distribusiTeX`Z`,'Peubah acak normal standar dengan rata-rata 0 dan simpangan baku 1.'],
  z:[distribusiTeX`z`,'Nilai baku pada sumbu distribusi normal standar.'],
  phi:[distribusiTeX`\Phi(z)`,'Peluang kumulatif di sebelah kiri z.'],
  P:[distribusiTeX`P`,'Peluang kejadian di dalam tanda kurung.'],
  X:[distribusiTeX`X`,'Nilai pada skala pengukuran asli.'],
  mu:[distribusiTeX`\mu`,'Rata-rata populasi.'],
  sigma:[distribusiTeX`\sigma`,'Simpangan baku populasi.'],
  n:[distribusiTeX`n`,'Banyak pengamatan dalam sampel.'],
  xbar:[distribusiTeX`\bar X`,'Rata-rata sampel sebagai peubah acak.'],
  xmean:[distribusiTeX`\bar x`,'Rata-rata yang diperoleh dari sampel.'],
  bounds:['!z₁, z₂','Batas bawah dan batas atas pada skala normal standar.'],
  zstar:[distribusiTeX`z^*`,'Nilai kritis positif Z yang menyisakan peluang sesuai ekor yang dipilih.'],
  alpha:[distribusiTeX`\alpha`,'Taraf signifikansi atau total peluang di luar interval kepercayaan.'],
  p:[distribusiTeX`p`,'Peluang pada ekor yang disebutkan dalam soal atau langkah.'],
  nu:[distribusiTeX`\nu`,'Derajat kebebasan distribusi.'],
  T:[distribusiTeX`T`,'Peubah acak yang mengikuti distribusi t.'],
  tcrit:[distribusiTeX`t_{p;\nu}`,'Nilai kritis t dengan peluang p di kanan dan derajat kebebasan ν.'],
  tobs:[distribusiTeX`t_{\mathrm{obs}}`,'Statistik t yang diperoleh dari sampel.'],
  se:[distribusiTeX`\mathrm{SE}`,'Galat baku, yaitu simpangan baku taksiran.'],
  s:[distribusiTeX`s`,'Simpangan baku sampel.'],
  pairs:['!Indeks 1 dan 2','Merujuk ke sampel atau kelompok pertama dan kedua.'],
  chi:[distribusiTeX`\chi^2_{\nu}`,'Peubah acak chi-kuadrat dengan derajat kebebasan ν.'],
  chicrit:[distribusiTeX`q_{p;\nu}`,'Nilai kritis chi-kuadrat dengan peluang p di sebelah kanan.'],
  chiobs:[distribusiTeX`\chi^2_{\mathrm{obs}}`,'Statistik chi-kuadrat yang dihitung dari data.'],
  oe:['!Oᵢ dan Eᵢ','Frekuensi teramati dan frekuensi harapan untuk kategori atau sel i.'],
  sum:[distribusiTeX`\sum`,'Menjumlahkan seluruh suku yang disebutkan.'],
  totals:['!Rᵢ, Cⱼ, N','Total baris i, total kolom j, dan total seluruh pengamatan.'],
  expCell:[distribusiTeX`E_{ij}`,'Frekuensi harapan pada sel baris i, kolom j ketika kedua variabel independen.'],
  rc:['!r dan c','Jumlah baris dan jumlah kolom pada tabel kontingensi.'],
  k:[distribusiTeX`k`,'Banyak kategori atau kelompok, sesuai konteks soal.'],
  s2:[distribusiTeX`s^2`,'Varians sampel.'],
  sig2:[distribusiTeX`\sigma^2`,'Varians populasi.'],
  interval:['![batas bawah, batas atas]','Kedua ujung interval kepercayaan.'],
  F:[distribusiTeX`F`,'Peubah acak yang mengikuti distribusi F.'],
  fcrit:[distribusiTeX`F_{p;\nu_1,\nu_2}`,'Nilai kritis F dengan peluang p di ekor kanan.'],
  fleft:[distribusiTeX`L_{p;\nu_1,\nu_2}`,'Nilai kritis F dengan peluang p di ekor kiri.'],
  dfs:['!ν₁ dan ν₂','Derajat kebebasan pembilang dan penyebut, dalam urutan tersebut.'],
  fobs:[distribusiTeX`F_{\mathrm{obs}}`,'Statistik F yang dihitung dari data.'],
  ms:['!MS antar dan MS dalam','Kuadrat tengah antarkelompok dan di dalam kelompok.'],
  N:[distribusiTeX`N`,'Jumlah pengamatan dari semua kelompok.'],
  R:[distribusiTeX`R`,'Rasio varians sampel pertama terhadap varians sampel kedua.']
};

const DISTRIBUSI_MATERI={
  z:{
    nama:'Normal standar (Z)', singkat:'Tabel Z',
    pengantar:'Tabel Z berisi peluang di kiri suatu skor baku. Bayangkan luas di bawah kurva normal dari sisi paling kiri sampai angka yang Anda tunjuk.',
    baca:[
      'Pilih tabel z positif atau z negatif. Gunakan tanda dan satu angka desimal pertama untuk baris, serta angka desimal kedua untuk kolom. Untuk −1,23, pilih tabel negatif, baris −1,2 dan kolom 0,03. Pada tabel negatif pecahan kolom memperbesar nilai mutlak z.',
      'Baca peluang di titik perpotongan. Untuk −1,23 hasilnya 0,10935, yaitu sekitar 10,935% di kiri. Untuk ekor kanan, kurangi peluang kiri dari 1.',
      'Untuk peluang di antara dua batas, kurangi peluang kiri batas atas dengan peluang kiri batas bawah. Untuk dua ekor simetris, kalikan peluang satu ekor dengan 2.',
      'Untuk mencari nilai z dari peluang, cari peluang terdekat di badan tabel lalu gabungkan baris dan kolomnya. Contoh 0,97500 berada pada 1,96. Tabel dibulatkan, sehingga nilai dari pembacaan terbalik adalah pendekatan.'
    ],
    catatan:'Tabel ini menampilkan peluang kumulatif dari sisi kiri. Jika tabel rujukan Anda memberi luas dari 0 sampai |z|, tambahkan luas itu ke 0,5 untuk z positif dan kurangi dari 0,5 untuk z negatif.',
    sumber:[['NIST/SEMATECH · Tabel normal standar','https://www.itl.nist.gov/div898/handbook/eda/section3/eda3671.htm']],
    rumus:[
      [distribusiTeX`\Phi(z)=P(Z\le z)\qquad P(Z>z)=1-\Phi(z)`,'phi','P','Z','z'],
      [distribusiTeX`P(z_1<Z<z_2)=\Phi(z_2)-\Phi(z_1)`,'P','Z','bounds','phi']
    ],
    contoh:[
      ['Mudah','Luas di kiri z positif','Tentukan peluang bahwa Z kurang dari atau sama dengan 1,23.',[
        ['Kenali area yang ditanyakan. Ini peluang kumulatif kiri, sehingga isi sel bisa dibaca langsung.'],
        ['Di tabel positif, cari baris 1,2 dan kolom 0,03.',distribusiTeX`P(Z\le 1{,}23)=\Phi(1{,}23)\approx0{,}89065`,'P','Z','phi'],
        ['Artinya sekitar 89,065% luas kurva berada di kiri 1,23.']
      ]],
      ['Mudah–sedang','Ekor kanan dari z negatif','Tentukan peluang Z lebih dari −0,85.',[
        ['Di tabel negatif, ambil baris −0,8 dan kolom 0,05.',distribusiTeX`\Phi(-0{,}85)\approx0{,}19766`,'phi'],
        ['Kurangi peluang kiri dari 1 untuk memperoleh peluang kanan.',distribusiTeX`P(Z>-0{,}85)\approx1-0{,}19766=0{,}80234`,'P','Z'],
        ['Sekitar 80,234% luas ada di kanan −0,85. Ini masuk akal karena batasnya berada di kiri rata-rata.']
      ]],
      ['Sedang','Luas di antara dua skor baku','Berapa peluang Z berada di antara −0,75 dan 1,40?',[
        ['Ambil peluang kiri −0,75 dari baris −0,7 dan kolom 0,05. Ambil peluang kiri 1,40 dari baris 1,4 dan kolom 0,00.',distribusiTeX`\Phi(-0{,}75)\approx0{,}22663,\qquad \Phi(1{,}40)\approx0{,}91924`,'phi'],
        ['Kurangi luas kiri batas atas dengan luas kiri batas bawah.',distribusiTeX`P(-0{,}75<Z<1{,}40)\approx0{,}91924-0{,}22663=0{,}69261`,'P','Z'],
        ['Peluangnya sekitar 69,26%. Selisih digit terakhir dapat terjadi karena setiap nilai tabel sudah dibulatkan.']
      ]],
      ['Sulit','Batas 2,5% skor tertinggi','Skor tes berdistribusi normal dengan rata-rata 100 dan simpangan baku 15. Berapa skor minimum untuk berada pada 2,5% tertinggi pada skala kontinu?',[
        ['Ubah ekor kanan 0,025 menjadi luas kiri 0,975.',distribusiTeX`\Phi(z^*)=1-0{,}025=0{,}975`,'phi','zstar'],
        ['Cari 0,97500 di badan tabel positif. Baris 1,9 dan kolom 0,06 memberi skor baku sekitar 1,96.'],
        ['Kembalikan skor baku ke satuan asli.',distribusiTeX`X=\mu+z^*\sigma\approx100+1{,}96(15)=129{,}4`,'X','mu','zstar','sigma'],
        ['Ambang skor kontinu sekitar 129,4. Sekitar 2,5% peserta berada di atas ambang ini.']
      ]],
      ['Sangat sulit','Merancang ukuran sampel untuk ketepatan 99%','Berat produk mengikuti distribusi normal dengan simpangan baku 12 gram. Berapa n minimum agar rata-rata sampel acak independen berjarak paling jauh 4 gram dari rata-rata populasi dengan peluang setidaknya 99%?',[
        ['Karena sampel berasal dari populasi normal, rata-rata sampel normal dengan galat baku berikut.',distribusiTeX`\mathrm{SE}(\bar X)=\frac{\sigma}{\sqrt n}=\frac{12}{\sqrt n}`,'se','xbar','sigma','n'],
        ['Bagi sisa peluang 0,01 ke dua ekor. Di tabel, peluang kiri 0,99500 berada di antara z = 2,57 dan z = 2,58. Gunakan 2,58 sebagai batas konservatif.'],
        ['Bakukan selisih 4 gram dan selesaikan syarat untuk n.',distribusiTeX`\frac{4}{12/\sqrt n}\ge 2{,}58\quad\Longrightarrow\quad n\ge\left(\frac{12(2{,}58)}{4}\right)^2=59{,}9076`,'n'],
        ['Periksa 59 dan 60. Batas baku terdekat masing-masing sekitar 2,56 dan 2,58, dengan peluang kiri 0,99477 dan 0,99506. Gunakan dua kali peluang kiri dikurangi 1.',distribusiTeX`P(|\bar X-\mu|\le4)\approx0{,}98954\ (n=59),\qquad 0{,}99012\ (n=60)`,'P','xbar','mu','n'],
        ['Peluang meningkat ketika n naik dan galat baku turun. Karena 59 belum cukup dan 60 memenuhi target, ambil minimum 60 pengamatan.']
      ]]
    ]
  },
  t:{
    nama:'Distribusi t Student', singkat:'Tabel t',
    pengantar:'Tabel t memberi nilai kritis berdasarkan derajat kebebasan dan luas ekor. Distribusi ini digunakan antara lain untuk inferensi rata-rata saat simpangan baku populasi ditaksir dari sampel.',
    baca:[
      'Tentukan derajat kebebasan sesuai metode. Untuk uji t satu sampel atau berpasangan, gunakan n − 1, dengan n adalah jumlah pengamatan atau pasangan. Untuk Welch, derajat kebebasan bisa pecahan.',
      'Pilih baris derajat kebebasan. Untuk uji satu sisi kanan dengan α = 0,05, pilih kolom p = 0,05. Sel tabel menunjukkan batas yang menyisakan 5% luas di kanan.',
      'Untuk uji satu sisi kiri, gunakan kolom p = α dan beri tanda negatif pada nilai tabel. Untuk uji dua sisi dengan α = 0,05, pilih p = 0,025 dan gunakan nilai negatif dan positif sebagai dua batas.',
      'Untuk membatasi nilai-p kanan dari statistik t positif, cari dua nilai kritis yang mengapitnya pada baris yang sama. Nilai kritis yang lebih besar memiliki peluang ekor yang lebih kecil. Untuk uji dua sisi, gunakan |t| dan kalikan batas peluang dengan 2.'
    ],
    catatan:'Baris ∞ adalah batas normal standar. Untuk derajat kebebasan pecahan atau yang tidak ditampilkan, gunakan pencarian nilai kritis. Jika hanya memakai tabel cetak untuk batas dua sisi, pembulatan derajat kebebasan ke bawah memberi batas kritis yang sedikit lebih besar.',
    sumber:[['NIST/SEMATECH · Nilai kritis t Student','https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm'],['NIST Dataplot · Interval selisih dua rata-rata dan metode Welch','https://itl.nist.gov/div898/software/dataplot/refman1/auxillar/diffmean.htm']],
    rumus:[
      [distribusiTeX`P(T>t_{p;\nu})=p\qquad P(T<-t_{p;\nu})=p`,'P','T','tcrit','p','nu'],
      [distribusiTeX`P(-t_{\alpha/2;\nu}\le T\le t_{\alpha/2;\nu})=1-\alpha`,'P','T','tcrit','alpha','nu']
    ],
    contoh:[
      ['Mudah','Nilai kritis satu sisi kanan','Tentukan nilai kritis t untuk ν = 10 dan α = 0,05 pada uji sisi kanan.',[
        ['Gunakan kolom ekor kanan p = 0,05 karena seluruh α ditempatkan di kanan.'],
        ['Baca perpotongan baris ν = 10 dengan kolom p = 0,05.',distribusiTeX`t_{0{,}05;10}\approx1{,}812`,'tcrit'],
        ['Untuk uji sisi kanan dengan derajat kebebasan ini, tolak hipotesis nol bila statistik t melampaui sekitar 1,812.']
      ]],
      ['Mudah–sedang','Keputusan pada uji sisi kiri','Sampel satu rata-rata berisi 16 pengamatan. Statistik t yang didapat −2,10 untuk hipotesis alternatif rata-rata lebih rendah. Tentukan keputusan pada α = 0,05.',[
        ['Derajat kebebasan adalah 16 − 1 = 15. Pada kolom p = 0,05, nilai kritis kanan 1,753.'],
        ['Cerminkan nilai kritis ke sisi kiri.',distribusiTeX`-t_{0{,}05;15}\approx-1{,}753`,'tcrit'],
        ['Statistik amatan lebih kecil dari batas kiri, sehingga tolak hipotesis nol.',distribusiTeX`t_{\mathrm{obs}}=-2{,}10<-1{,}753`,'tobs']
      ]],
      ['Sedang','Mengapit nilai-p dua sisi','Diketahui statistik t amatan = −2,45 pada uji dua sisi dengan ν = 12. Gunakan tabel untuk mengapit nilai-p.',[
        ['Gunakan besar statistik tanpa tandanya, yaitu 2,45. Di baris 12, kolom p = 0,025 memberi 2,179 dan p = 0,01 memberi 2,681.',distribusiTeX`2{,}179<|t_{\mathrm{obs}}|=2{,}45<2{,}681`,'tobs'],
        ['Karena nilai kritis naik saat peluang ekor kanan turun, peluang satu ekor berada di antara 0,01 dan 0,025.',distribusiTeX`0{,}010<P(T>2{,}45)<0{,}025`,'P','T'],
        ['Kalikan kedua batas dengan 2. Nilai-p berada di antara 0,020 dan 0,050. Tolak hipotesis nol pada α = 0,05, sedangkan pada α = 0,01 bukti belum cukup.']
      ]],
      ['Sulit','Interval kepercayaan satu rata-rata','Sampel acak 16 pengamatan dari populasi normal memiliki rata-rata 52 dan simpangan baku sampel 8. Hitung interval kepercayaan 95% untuk rata-rata populasi.',[
        ['Dengan dua ekor, tempatkan 0,025 di tiap ekor. Di baris 15 dan kolom p = 0,025, baca t kritis 2,131.'],
        ['Hitung galat baku sampel.',distribusiTeX`\mathrm{SE}=\frac{s}{\sqrt n}=\frac{8}{\sqrt{16}}=2`,'se','s','n'],
        ['Kurangi dan tambahkan marjin galat pada rata-rata sampel.',distribusiTeX`\bar x\pm t_{0{,}025;15}\,\mathrm{SE}\approx52\pm2{,}131(2)=[47{,}74,\ 56{,}26]`,'xmean','tcrit','se'],
        ['Interval kepercayaan 95% adalah sekitar 47,74 sampai 56,26.']
      ]],
      ['Sangat sulit','Interval Welch untuk dua rata-rata','Dua sampel independen dari populasi yang mendekati normal memiliki (n, rata-rata, simpangan baku) sebesar (12, 81, 10) dan (10, 72, 8). Gunakan tabel t untuk interval kepercayaan 95% bagi selisih rata-rata populasi pertama dikurangi kedua, tanpa mengasumsikan varians sama.',[
        ['Gunakan galat baku Welch. Kedua kontribusi varians dihitung dari sampel masing-masing.',distribusiTeX`\mathrm{SE}=\sqrt{\frac{s_1^2}{n_1}+\frac{s_2^2}{n_2}}=\sqrt{\frac{100}{12}+\frac{64}{10}}\approx3{,}8384`,'se','s','n','pairs'],
        ['Hitung derajat kebebasan Welch–Satterthwaite dengan angka penuh sebelum membulatkan.',distribusiTeX`\nu=\frac{(100/12+64/10)^2}{(100/12)^2/11+(64/10)^2/9}\approx19{,}98`,'nu'],
        ['Jika memakai tabel derajat kebebasan bulat, gunakan baris 19 dan kolom p = 0,025. Nilai kritisnya 2,093.'],
        ['Hitung interval dari selisih rata-rata 9 dan galat baku.',distribusiTeX`(\bar x_1-\bar x_2)\pm t_{0{,}025;19}\,\mathrm{SE}\approx9\pm2{,}093(3{,}8384)=[0{,}97,\ 17{,}03]`,'xmean','pairs','tcrit','se'],
        ['Seluruh interval berada di atas nol, sehingga data mendukung rata-rata populasi pertama yang lebih tinggi. Untuk perhitungan tanpa pembulatan baris, masukkan ν pecahan ke pencarian nilai kritis.']
      ]]
    ]
  },
  chi:{
    nama:'Distribusi Chi-Kuadrat (χ²)', singkat:'Tabel χ²',
    pengantar:'Tabel chi-kuadrat memberi nilai kritis untuk distribusi yang bermula dari nol dan condong ke kanan. Ini membantu membaca uji frekuensi dan membuat inferensi tentang varians populasi normal.',
    baca:[
      'Hitung derajat kebebasan sesuai metode. Untuk uji varians satu sampel gunakan n − 1. Untuk independensi pada tabel r × c gunakan (r − 1)(c − 1). Untuk kecocokan k kategori dengan peluang ditentukan sebelumnya gunakan k − 1. Parameter yang ditaksir dari data dapat mengurangi derajat kebebasan uji kecocokan.',
      'Kolom p pada tabel ini selalu menyatakan luas di kanan. Untuk batas kanan dengan luas 0,05, pilih p = 0,05 pada baris derajat kebebasan.',
      'Untuk batas kiri dengan luas 0,05, pilih p = 0,95, karena 95% kurva berada di kanan batas tersebut. Untuk dua batas dengan luas 0,025 pada masing-masing ekor, pilih kolom 0,975 untuk batas kiri dan 0,025 untuk batas kanan.',
      'Untuk mengapit nilai-p suatu uji kecocokan atau independensi, cocokkan statistik χ² dengan dua nilai kritis terdekat pada baris yang sama. Peluang ekor kanan turun ketika statistik naik.'
    ],
    catatan:'Distribusi χ² tidak simetris. Baca kedua batas secara terpisah. Tabel rujukan NIST memakai peluang kiri pada kepala kolom, sehingga p pada tabel di sini adalah 1 dikurangi peluang pada kepala kolom NIST.',
    sumber:[['NIST/SEMATECH · Nilai kritis chi-kuadrat','https://www.itl.nist.gov/div898/handbook/eda/section3/eda3674.htm'],
      ['NIST/SEMATECH · Interval kepercayaan simpangan baku','https://www.itl.nist.gov/div898/handbook/prc/section2/prc231.htm']],
    rumus:[
      [distribusiTeX`P(\chi^2_\nu>q_{p;\nu})=p\qquad P(\chi^2_\nu\le q_{p;\nu})=1-p`,'P','chi','chicrit','p','nu']
    ],
    contoh:[
      ['Mudah','Batas kanan distribusi χ²','Carilah batas kanan yang menyisakan 5% luas untuk distribusi χ² dengan ν = 6.',[
        ['Gunakan baris ν = 6 dan kolom ekor kanan p = 0,05.'],
        ['Baca titik perpotongan pada tabel.',distribusiTeX`q_{0{,}05;6}\approx12{,}592`,'chicrit'],
        ['Sekitar 5% luas ada di kanan 12,592 dan sekitar 95% di kirinya.']
      ]],
      ['Mudah–sedang','Batas kiri distribusi χ²','Carilah batas yang memiliki 5% luas di kirinya untuk ν = 9.',[
        ['Ubah luas kiri 0,05 menjadi luas kanan 1 − 0,05 = 0,95.'],
        ['Pakai baris 9 dan kolom p = 0,95. Nilainya sekitar 3,325.',distribusiTeX`P(\chi^2_9\le q_{0{,}95;9})=0{,}05,\qquad q_{0{,}95;9}\approx3{,}325`,'P','chi','chicrit'],
        ['Untuk uji varians satu sisi kiri dengan ν = 9 dan α = 0,05, statistik di bawah batas ini masuk wilayah penolakan.']
      ]],
      ['Sedang','Uji kecocokan empat kategori','Dari 60 responden diperoleh frekuensi pilihan A, B, C, D sebesar 24, 18, 10, dan 8. Uji apakah empat pilihan sama populer pada α = 0,05. Asumsikan responden independen.',[
        ['Di bawah hipotesis peluang sama, harapkan 60/4 = 15 pengamatan per kategori.'],
        ['Jumlahkan kontribusi selisih kuadrat dibagi frekuensi harapan.',distribusiTeX`\chi^2_{\mathrm{obs}}=\sum_{i=1}^4\frac{(O_i-E_i)^2}{E_i}=\frac{81+9+25+49}{15}\approx10{,}933`,'chiobs','sum','oe'],
        ['Peluang kategori ditetapkan di awal. Gunakan ν = 4 − 1 = 3. Kolom 0,025 memberi 9,348 dan kolom 0,01 memberi 11,345.'],
        ['Statistik 10,933 ada di antara batas tersebut, sehingga nilai-p berada di antara 0,01 dan 0,025. Karena lebih kecil dari 0,05, tolak hipotesis empat pilihan sama populer.']
      ]],
      ['Sulit','Uji independensi tabel 2 × 3','Pada dua kelompok independen, frekuensi untuk kategori A, B, C masing-masing adalah (30, 20, 10) dan (10, 20, 30). Pada α = 0,01, apakah data mendukung hubungan kelompok dan kategori?',[
        ['Jumlah setiap baris adalah 60, jumlah setiap kolom 40, dan jumlah keseluruhan 120. Hitung frekuensi harapan setiap sel.',distribusiTeX`E_{ij}=\frac{R_iC_j}{N}=\frac{60(40)}{120}=20`,'expCell','totals'],
        ['Empat sel berbeda 10 dari harapannya, dua sel lainnya sama dengan harapannya. Jumlahkan kontribusinya.',distribusiTeX`\chi^2_{\mathrm{obs}}=4\left(\frac{10^2}{20}\right)+2\left(\frac{0^2}{20}\right)=20`,'chiobs'],
        ['Gunakan derajat kebebasan tabel kontingensi.',distribusiTeX`\nu=(r-1)(c-1)=(2-1)(3-1)=2`,'nu','rc'],
        ['Pada ν = 2, kolom p = 0,001 memberi 13,816. Karena 20 lebih besar, nilai-p < 0,001. Tolak independensi pada taraf 0,01.']
      ]],
      ['Sangat sulit','Interval kepercayaan varians dan simpangan baku','Sebanyak 15 pengukuran independen dari populasi normal memiliki varians sampel 36 satuan kuadrat. Gunakan tabel χ² untuk interval kepercayaan 95% bagi varians dan simpangan baku populasi.',[
        ['Gunakan ν = 14. Untuk 0,025 di tiap ekor, ambil batas kiri dari p = 0,975 dan batas kanan dari p = 0,025.',distribusiTeX`q_{0{,}975;14}\approx5{,}629,\qquad q_{0{,}025;14}\approx26{,}119`,'chicrit'],
        ['Statistik yang memiliki distribusi χ² membagi (n − 1)s² dengan varians populasi. Saat menyelesaikan untuk varians, nilai kritis yang lebih besar menjadi penyebut batas bawah.',distribusiTeX`\frac{(n-1)s^2}{q_{0{,}025;14}}\le\sigma^2\le\frac{(n-1)s^2}{q_{0{,}975;14}}`,'n','s2','chicrit','sig2'],
        ['Masukkan pembilang 14 × 36 = 504 dan kedua nilai kritis.',distribusiTeX`\left[\frac{504}{26{,}119},\ \frac{504}{5{,}629}\right]\approx[19{,}30,\ 89{,}54]`,'interval'],
        ['Ambil akar kuadrat setiap batas interval varians untuk memperoleh interval bagi simpangan baku.',distribusiTeX`[\sqrt{19{,}30},\ \sqrt{89{,}54}]\approx[4{,}39,\ 9{,}46]`,'interval'],
        ['Varians dinyatakan dalam satuan kuadrat, sedangkan simpangan baku dalam satuan pengukuran asli.']
      ]]
    ]
  },
  f:{
    nama:'Distribusi F', singkat:'Tabel F',
    pengantar:'Distribusi F memiliki dua derajat kebebasan. Tabelnya digunakan antara lain untuk membandingkan varians dua populasi normal dan untuk membaca statistik ANOVA.',
    baca:[
      'Pilih ekor dan peluang yang sesuai. Tabel kanan pada p = 0,05 memberi batas yang dilampaui oleh 5% luas distribusi.',
      'Tentukan ν₁ untuk pembilang dan ν₂ untuk penyebut. Pada tabel F ini, ν₁ ada di kolom dan ν₂ ada di baris. Misalnya ν₁ = 4 dan ν₂ = 12 berada di kolom 4, baris 12.',
      'Untuk uji kanan, tolak bila statistik F lebih besar dari nilai kritis kanan. Untuk uji kiri, gunakan nilai kritis kiri. Untuk uji dua sisi, alokasikan α/2 pada setiap ekor dan baca batas kiri serta kanan.',
      'Jika hanya ada tabel kanan, dapatkan batas kiri dengan menukar ν₁ dan ν₂ saat membaca nilai kritis kanan, lalu ambil kebalikannya. Di situs ini batas kiri juga dapat ditampilkan langsung.',
      'Untuk mengapit nilai-p kanan, pertahankan kedua derajat kebebasan dan ubah pilihan p. Cari dua nilai kritis kanan yang mengapit statistik F amatan.'
    ],
    catatan:'Pada uji rasio varians, urutan sampel menentukan arah hipotesis dan derajat kebebasan. Pada ANOVA satu arah, pembilang adalah kuadrat tengah antarkelompok dan penyebut adalah kuadrat tengah dalam kelompok.',
    sumber:[['NIST/SEMATECH · Nilai kritis F ekor kanan','https://www.itl.nist.gov/div898/handbook/eda/section3/eda3673.htm'],
      ['NIST/SEMATECH · Interval kepercayaan rasio varians','https://www.itl.nist.gov/div898/handbook/prc/section3/prc32.htm']],
    rumus:[
      [distribusiTeX`P(F>F_{p;\nu_1,\nu_2})=p\qquad P(F<L_{p;\nu_1,\nu_2})=p`,'P','F','fcrit','fleft','p','dfs'],
      [distribusiTeX`L_{p;\nu_1,\nu_2}=\frac{1}{F_{p;\nu_2,\nu_1}}`,'fleft','fcrit','p','dfs']
    ],
    contoh:[
      ['Mudah','Membaca kolom dan baris F','Cari nilai kritis F ekor kanan untuk p = 0,05, ν₁ = 4, dan ν₂ = 12.',[
        ['Pilih ekor kanan dan p = 0,05.'],
        ['Di blok kolom 1–10, baca kolom pembilang 4 dan baris penyebut 12.',distribusiTeX`F_{0{,}05;4,12}\approx3{,}259`,'fcrit'],
        ['Sekitar 5% luas distribusi F dengan urutan derajat kebebasan ini berada di kanan 3,259.']
      ]],
      ['Mudah–sedang','Uji apakah varians pertama lebih besar','Dua sampel independen dari populasi normal memiliki n₁ = 9, n₂ = 11, s₁² = 42, dan s₂² = 12. Uji apakah varians populasi pertama lebih besar dengan α = 0,05.',[
        ['Hipotesis alternatif mengarah ke kanan jika varians pertama berada pada pembilang. Hitung rasio dan derajat kebebasannya.',distribusiTeX`F_{\mathrm{obs}}=\frac{s_1^2}{s_2^2}=\frac{42}{12}=3{,}5,\qquad (\nu_1,\nu_2)=(8,10)`,'fobs','s2','pairs','dfs'],
        ['Pilih ekor kanan p = 0,05. Pada kolom 8 dan baris 10, nilai kritisnya 3,072.'],
        ['Statistik 3,5 lebih besar dari 3,072. Tolak kesamaan varians pada taraf 5% untuk alternatif bahwa varians pertama lebih besar.']
      ]],
      ['Sedang','Mendapatkan batas kiri dari tabel kanan','Rasio varians sampel pertama terhadap kedua adalah 0,15, dengan ν₁ = 5 dan ν₂ = 9. Sampel independen berasal dari populasi normal. Uji apakah varians populasi pertama lebih kecil pada α = 0,05, menggunakan tabel kanan saja.',[
        ['Karena alternatifnya lebih kecil, cari batas kiri. Untuk memakai tabel kanan, tukar posisi derajat kebebasan. Baca kolom 9 dan baris 5 pada p = 0,05.',distribusiTeX`F_{0{,}05;9,5}\approx4{,}772`,'fcrit'],
        ['Ambil kebalikannya untuk kembali ke urutan derajat kebebasan awal.',distribusiTeX`L_{0{,}05;5,9}=\frac{1}{F_{0{,}05;9,5}}\approx\frac1{4{,}772}=0{,}210`,'fleft','fcrit'],
        ['Karena 0,15 di bawah 0,210, statistik masuk wilayah penolakan kiri. Data mendukung varians populasi pertama lebih kecil pada taraf 5%.']
      ]],
      ['Sulit','ANOVA satu arah dan kisaran nilai-p','Empat kelompok independen menghasilkan total 24 pengamatan. Jumlah kuadrat antarkelompok 180 dan jumlah kuadrat dalam kelompok 300. Dengan asumsi ANOVA terpenuhi, uji kesamaan rata-rata dan apit nilai-p.',[
        ['Tentukan derajat kebebasan antarkelompok dan dalam kelompok.',distribusiTeX`\nu_1=k-1=3,\qquad \nu_2=N-k=20`,'dfs','k','N'],
        ['Bagi setiap jumlah kuadrat dengan derajat kebebasannya, lalu bandingkan kedua kuadrat tengah.',distribusiTeX`F_{\mathrm{obs}}=\frac{\mathrm{MS}_{\mathrm{antar}}}{\mathrm{MS}_{\mathrm{dalam}}}=\frac{180/3}{300/20}=4`,'fobs','ms'],
        ['Tetap di kolom 3 dan baris 20. Nilai kritis kanan p = 0,025 adalah 3,859, sedangkan untuk p = 0,01 nilainya 4,938.'],
        ['Karena 3,859 < 4 < 4,938, nilai-p berada di antara 0,01 dan 0,025. Tolak kesamaan semua rata-rata pada α = 0,05. Hasil ANOVA ini belum menentukan pasangan kelompok yang berbeda.']
      ]],
      ['Sangat sulit','Interval rasio dua varians','Dua sampel independen dari populasi normal memberikan n₁ = 13, n₂ = 9, s₁² = 36, dan s₂² = 16. Bentuk interval kepercayaan 95% bagi σ₁²/σ₂² dan periksa apakah rasio 1 masih sesuai dengan data.',[
        ['Rasio varians sampel adalah 36/16 = 2,25 dengan urutan derajat kebebasan (12, 8).'],
        ['Bagi α = 0,05 ke dua ekor. Baca F kanan pada p = 0,025 dengan urutan (12, 8) dan (8, 12). Ambil kebalikan nilai kedua untuk batas kiri distribusi awal.',distribusiTeX`F_{0{,}025;12,8}\approx4{,}200,\qquad L_{0{,}025;12,8}\approx1/3{,}512\approx0{,}285`,'fcrit','fleft'],
        ['Untuk mengisolasi rasio varians populasi, bagi rasio amatan dengan batas kanan untuk ujung bawah dan dengan batas kiri untuk ujung atas. Gunakan nilai sebelum dibulatkan bila tersedia.',distribusiTeX`\frac{R}{F_{0{,}025;12,8}}\le\frac{\sigma_1^2}{\sigma_2^2}\le\frac{R}{L_{0{,}025;12,8}}\quad\Longrightarrow\quad[0{,}536,\ 7{,}901]`,'R','fcrit','fleft','sig2','pairs'],
        ['Interval memuat 1. Pada uji dua sisi dengan taraf 5%, data belum memberi bukti yang cukup bahwa kedua varians populasi berbeda.']
      ]]
    ]
  }
};
