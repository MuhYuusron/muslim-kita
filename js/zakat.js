let currentType = "maal";
let liveGoldPrice = 2500000; // Default fallback (Estimasi 2026)
let isGoldDataLive = false; // Status apakah data dari API atau fallback

async function renderZakat(container) {
  // Loading state
  container.innerHTML = `
        <div class="text-center mt-10">
            <i class="fas fa-circle-notch fa-spin text-primary text-3xl"></i>
            <p class="text-gray-500 dark:text-gray-400 mt-2">Memuat Data Harga Emas...</p>
        </div>
    `;

  isGoldDataLive = false;

  // Coba ambil harga emas live
  try {
    // Menggunakan endpoint HargaEmas.org (Antam) via Wrapper yang lebih stabil
    const res = await fetch("https://logam-mulia-api.vercel.app/prices/hargaemas-org");
    const data = await res.json();
    
    if (data && data.data && data.data.length > 0) {
      const price = data.data[0].sell || data.data[0].price;
      if (price) {
        liveGoldPrice = parseFloat(price);
        isGoldDataLive = true;
      }
    }
  } catch (e) {
    console.log("Primary API failed, trying backup...");
    // Backup: IndoGold jika yang pertama gagal
    try {
        const res = await fetch("https://logam-mulia-api.vercel.app/prices/indogold");
        const data = await res.json();
        if (data && data.data && data.data.length > 0) {
            const price = data.data[0].sell || data.data[0].price;
            if (price) {
                liveGoldPrice = parseFloat(price);
                isGoldDataLive = true;
            }
        }
    } catch(ex) {
        console.log("All gold APIs failed.");
    }
  }

  container.innerHTML = `
        <div class="fade-in-up pb-40 max-w-lg mx-auto">
            <div class="text-center mb-8">
                <h2 class="text-3xl font-bold text-primary dark:text-white mb-1">Kalkulator Zakat</h2>
                <p class="text-sm text-slate-500 dark:text-slate-400">Hitung kewajiban, bersihkan harta</p>
            </div>

            <div class="bg-white/80 dark:bg-darkSurface/80 backdrop-blur-xl rounded-[2rem] shadow-xl border border-white/20 dark:border-white/5 overflow-hidden relative">
                <div class="flex border-b border-slate-100 dark:border-slate-700">
                    <button onclick="switchTabZakat('maal')" id="tab-maal" class="flex-1 py-5 text-sm font-bold text-primary border-b-2 border-primary bg-primary/5 transition-all hover:bg-primary/10">
                        Zakat Maal
                    </button>
                    <button onclick="switchTabZakat('fitrah')" id="tab-fitrah" class="flex-1 py-5 text-sm font-bold text-slate-400 dark:text-slate-500 hover:text-primary hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                        Zakat Fitrah
                    </button>
                </div>

                <div class="p-6">
                    <div id="form-container">
                        ${getFormMaal(liveGoldPrice)}
                    </div>

                    <div id="result-box" class="hidden mt-6 bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-2xl p-6 border border-primary/20 text-center animate-fade-in relative overflow-hidden">
                    </div>
                </div>
            </div>

            <div id="info-container" class="mt-6 space-y-4">
                ${getInfoMaal()}
            </div>
        </div>
    `;
}

// --- LOGIKA GANTI TAB ---
function switchTabZakat(type) {
  currentType = type;

  // Update Tampilan Tab
  const tabMaal = document.getElementById("tab-maal");
  const tabFitrah = document.getElementById("tab-fitrah");
  const activeClass = "text-primary border-b-2 border-primary bg-primary/5";
  const inactiveClass =
    "text-slate-400 dark:text-slate-500 border-b-0 border-transparent hover:text-primary";

  if (type === "maal") {
    tabMaal.className = `flex-1 py-4 text-sm font-bold transition-all ${activeClass}`;
    tabFitrah.className = `flex-1 py-4 text-sm font-bold transition-all ${inactiveClass}`;
    document.getElementById("form-container").innerHTML =
      getFormMaal(liveGoldPrice);
    document.getElementById("info-container").innerHTML = getInfoMaal();
  } else {
    tabMaal.className = `flex-1 py-4 text-sm font-bold transition-all ${inactiveClass}`;
    tabFitrah.className = `flex-1 py-4 text-sm font-bold transition-all ${activeClass}`;
    document.getElementById("form-container").innerHTML = getFormFitrah();
    document.getElementById("info-container").innerHTML = getInfoFitrah();
  }

  // Sembunyikan hasil lama
  document.getElementById("result-box").classList.add("hidden");
}

// --- HTML GENERATORS (FORM) ---
function getFormMaal(goldPrice) {
  // Tentukan status UI berdasarkan keberhasilan API
  const statusBadge = isGoldDataLive 
      ? `<div class="absolute right-4 top-3.5 text-xs text-primary font-bold flex items-center gap-1"><i class="fas fa-check-circle"></i> Live</div>`
      : `<div class="absolute right-4 top-3.5 text-xs text-amber-500 font-bold flex items-center gap-1"><i class="fas fa-exclamation-triangle"></i> Manual</div>`;
  
  const inputState = isGoldDataLive 
      ? `readonly class="w-full pl-12 pr-4 py-4 bg-slate-100 dark:bg-dark/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none font-mono text-slate-500 dark:text-slate-400 cursor-not-allowed"`
      : `class="w-full pl-12 pr-4 py-4 bg-white dark:bg-dark border border-amber-300 dark:border-amber-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-slate-700 dark:text-slate-200 shadow-sm"`;

  return `
        <div class="space-y-4 animate-fade-in">
            <div>
                <label class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 ml-1">Total Harta (Tabungan/Emas/Aset)</label>
                <div class="relative">
                    <span class="absolute left-4 top-4 text-slate-400 font-bold">Rp</span>
                    <input type="number" id="input-harta" onkeydown="if(['e', 'E', '+', '-'].includes(event.key)) event.preventDefault()" placeholder="0" class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-dark border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary font-mono text-slate-700 dark:text-slate-200 shadow-sm transition-all">
                </div>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 ml-1">Hutang Jatuh Tempo (Cicilan)</label>
                <div class="relative">
                    <span class="absolute left-4 top-4 text-slate-400 font-bold">Rp</span>
                    <input type="number" id="input-hutang" onkeydown="if(['e', 'E', '+', '-'].includes(event.key)) event.preventDefault()" placeholder="0" class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-dark border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary font-mono text-slate-700 dark:text-slate-200 shadow-sm transition-all">
                </div>
                <p class="text-[10px] text-slate-400 mt-1 ml-1 italic">*Hutang mengurangi kewajiban zakat</p>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 ml-1">Harga Emas (Update Hari Ini)</label>
                <div class="relative">
                    <span class="absolute left-4 top-4 text-slate-400 font-bold">Rp</span>
                    <input type="number" id="input-emas" onkeydown="if(['e', 'E', '+', '-'].includes(event.key)) event.preventDefault()" value="${goldPrice}" ${inputState}>
                    ${statusBadge}
                </div>
                ${!isGoldDataLive ? '<p class="text-[10px] text-amber-500 mt-1 ml-1 italic">*Gagal memuat data live. Mohon input harga emas hari ini secara manual agar perhitungan zakat akurat.</p>' : ''}
            </div>
            <button onclick="hitungMaal()" class="w-full bg-gradient-to-r from-primary to-[#6D28D9] text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-[1.02] active:scale-95 transition-all mt-4">
                Hitung Zakat Maal
            </button>
        </div>
    `;
}

function getFormFitrah() {
  // BAGIAN INI SUDAH DIUBAH: Dropdown dihapus, diganti Input Manual
  return `
        <div class="space-y-4 animate-fade-in">
            <div>
                <label class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 ml-1">Jumlah Jiwa (Orang)</label>
                <div class="relative">
                    <span class="absolute left-4 top-4 text-slate-400"><i class="fas fa-users"></i></span>
                    <input type="number" id="input-orang" onkeydown="if(['e', 'E', '+', '-', '.'].includes(event.key)) event.preventDefault()" value="1" min="1" class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-dark border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary font-mono text-slate-700 dark:text-slate-200 shadow-sm">
                </div>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 ml-1">Harga Beras (Per Liter)</label>
                <div class="relative">
                    <span class="absolute left-4 top-4 text-slate-400 font-bold">Rp</span>
                    <input type="number" id="input-beras" onkeydown="if(['e', 'E', '+', '-'].includes(event.key)) event.preventDefault()" placeholder="Contoh: 12000" class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-dark border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary font-mono text-slate-700 dark:text-slate-200 shadow-sm">
                </div>
                <p class="text-[10px] text-slate-400 mt-1 ml-1 italic">*Standar zakat fitrah 3.5 Liter per orang</p>
            </div>
            <button onclick="hitungFitrah()" class="w-full bg-gradient-to-r from-primary to-[#6D28D9] text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-[1.02] active:scale-95 transition-all mt-4">
                Hitung Zakat Fitrah
            </button>
        </div>
    `;
}

// --- HTML GENERATORS (EDUKASI) ---
function getInfoMaal() {
  return `
        <div class="bg-white/60 dark:bg-darkSurface/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in">
            <h3 class="font-bold text-slate-700 dark:text-slate-200 mb-3 border-l-4 border-primary pl-3">Niat Zakat Maal</h3>
            <p class="text-right font-arab text-2xl text-slate-800 dark:text-slate-200 leading-loose mb-2">نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلَّهِ تَعَالَى</p>
            <p class="text-xs text-primary italic mb-1 font-medium">Nawaitu an ukhrija zakata maali fardhan lillahi ta’ala.</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">"Aku niat mengeluarkan zakat maalku, fardhu karena Allah Ta’ala."</p>
        </div>

        <div class="bg-white/60 dark:bg-darkSurface/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in">
            <h3 class="font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <i class="fas fa-info-circle text-primary"></i> Syarat & Ketentuan
            </h3>
            <ul class="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li class="flex gap-2"><i class="fas fa-check text-primary mt-1"></i> <span>Harta milik sendiri secara penuh (bukan pinjaman).</span></li>
                <li class="flex gap-2"><i class="fas fa-check text-primary mt-1"></i> <span>Mencapai <strong>Nisab</strong> (setara 85 gram emas).</span></li>
                <li class="flex gap-2"><i class="fas fa-check text-primary mt-1"></i> <span>Telah berlalu <strong>Haul</strong> (disimpan selama 1 tahun Hijriyah).</span></li>
            </ul>
        </div>
    `;
}

function getInfoFitrah() {
  return `
        <div class="bg-white/60 dark:bg-darkSurface/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in">
            <h3 class="font-bold text-slate-700 dark:text-slate-200 mb-3 border-l-4 border-primary pl-3">Niat Zakat Fitrah</h3>
            <p class="text-right font-arab text-2xl text-slate-800 dark:text-slate-200 leading-loose mb-2">نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنِّيْ وَعَنْ جَمِيْعِ مَا يَلْزَمُنِيْ نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلَّهِ تَعَالَى</p>
            <p class="text-xs text-primary italic mb-1 font-medium">Nawaitu an ukhrija zakatal fitri 'anni wa 'an jami'i ma yalzamuni nafaqatuhum syar'an fardhan lillahi ta'ala.</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">"Aku niat mengeluarkan zakat fitrah untuk diriku dan seluruh orang yang nafkahnya menjadi tanggunganku, fardhu karena Allah Ta’ala."</p>
        </div>

        <div class="bg-white/60 dark:bg-darkSurface/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in">
            <h3 class="font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <i class="fas fa-info-circle text-primary"></i> Syarat & Ketentuan
            </h3>
            <ul class="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li class="flex gap-2"><i class="fas fa-check text-primary mt-1"></i> <span>Beragama Islam & Merdeka.</span></li>
                <li class="flex gap-2"><i class="fas fa-check text-primary mt-1"></i> <span>Menemui bulan Ramadhan dan awal Syawal (Malam Takbiran).</span></li>
                <li class="flex gap-2"><i class="fas fa-check text-primary mt-1"></i> <span>Memiliki kelebihan makanan pokok untuk diri & keluarga pada malam hari raya.</span></li>
            </ul>
        </div>
    `;
}

// --- LOGIKA PERHITUNGAN ---
function hitungMaal() {
  const harta = parseFloat(document.getElementById("input-harta").value) || 0;
  const hutang = parseFloat(document.getElementById("input-hutang").value) || 0;
  const hargaEmas =
    parseFloat(document.getElementById("input-emas").value) || 0;

  const nisab = 85 * hargaEmas;
  const hartaBersih = harta - hutang;
  const resultBox = document.getElementById("result-box");

  resultBox.classList.remove("hidden");

  if (hartaBersih >= nisab) {
    const zakat = hartaBersih * 0.025;
    resultBox.innerHTML = `
            <div class="animate-bounce-small">
                <p class="text-xs font-bold text-primary uppercase tracking-widest mb-2">Total Wajib Zakat</p>
                <p class="text-4xl font-bold text-gradient-gold font-mono mb-4">Rp ${zakat.toLocaleString("id-ID")}</p>
                <div class="text-xs text-slate-500 dark:text-slate-400 space-y-1 border-t border-primary/20 pt-2 mt-2">
                    <div class="flex justify-between"><span>Harta Bersih:</span> <span class="font-mono">Rp ${hartaBersih.toLocaleString("id-ID")}</span></div>
                    <div class="flex justify-between"><span>Nisab (85g Emas):</span> <span class="font-mono">Rp ${nisab.toLocaleString("id-ID")}</span></div>
                    <div class="mt-2 text-primary font-bold bg-primary/10 py-1 rounded">✅ Wajib (Mencapai Nisab)</div>
                </div>
            </div>
        `;
  } else {
    resultBox.innerHTML = `
            <div>
                <p class="text-lg font-bold text-slate-600 dark:text-slate-300">Belum Wajib Zakat</p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">Harta bersih Anda belum mencapai Nisab.</p>
                <div class="text-xs text-slate-400 dark:text-slate-500 border-t border-primary/20 pt-2 space-y-1">
                    <div class="flex justify-between"><span>Harta Bersih:</span> <span class="font-mono">Rp ${hartaBersih.toLocaleString("id-ID")}</span></div>
                    <div class="flex justify-between"><span>Batas Nisab:</span> <span class="font-mono">Rp ${nisab.toLocaleString("id-ID")}</span></div>
                    <div class="mt-2 text-slate-500 dark:text-slate-400 font-bold bg-slate-200 dark:bg-slate-700 py-1 rounded">Kurang: Rp ${(nisab - hartaBersih).toLocaleString("id-ID")}</div>
                </div>
            </div>
        `;
  }
}

function hitungFitrah() {
  const orang = parseFloat(document.getElementById("input-orang").value) || 0;
  const harga = parseFloat(document.getElementById("input-beras").value) || 0; // Sekarang mengambil dari input manual
  const totalUang = orang * 3.5 * harga;
  const totalLiter = orang * 3.5;

  const resultBox = document.getElementById("result-box");
  resultBox.classList.remove("hidden");

  resultBox.innerHTML = `
        <div class="animate-bounce-small">
            <p class="text-xs font-bold text-primary uppercase tracking-widest mb-2">Total Zakat Fitrah</p>
            <p class="text-4xl font-bold text-gradient-gold font-mono mb-4">Rp ${totalUang.toLocaleString("id-ID")}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-2 font-medium">Atau setara <span class="font-bold text-slate-700 dark:text-slate-200">${totalLiter} Liter</span> Beras</p>
            
            <div class="text-xs text-slate-500 dark:text-slate-400 space-y-1 border-t border-primary/20 pt-2 mt-2">
                <div class="flex justify-between"><span>Jumlah Jiwa:</span> <span class="font-mono font-bold">${orang} Orang</span></div>
                <div class="flex justify-between"><span>Harga Beras/Liter:</span> <span class="font-mono">Rp ${harga.toLocaleString("id-ID")}</span></div>
            </div>
        </div>
    `;
}
