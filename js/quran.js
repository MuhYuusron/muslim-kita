let quranContainer = null; // Simpan referensi container
let allSurahs = []; // Cache data surah agar pencarian cepat

async function renderQuran(container) {
  quranContainer = container;
  // 1. Tampilkan Loading State
  container.innerHTML = `
        <div class="text-center mt-10">
            <i class="fas fa-circle-notch fa-spin text-primary text-3xl"></i>
            <p class="text-gray-500 dark:text-gray-400 mt-2">Memuat Daftar Surah...</p>
        </div>
    `;

  try {
    // 2. Ambil Data dari API (Cek cache dulu)
    if (allSurahs.length === 0) {
        const response = await fetch("https://api.quran.com/api/v4/chapters?language=id");
        const data = await response.json();
        allSurahs = data.chapters;
    }

    // 3. Render Structure (Search Bar + Grid Container)
    container.innerHTML = `
        <div class="pb-40 fade-in-up">
            <!-- Search Bar -->
            <div class="sticky top-0 z-30 bg-background/95 dark:bg-dark/95 backdrop-blur-xl py-4 mb-4 border-b border-slate-200/50 dark:border-slate-700/50 -mx-5 px-5 transition-colors duration-300">
                <div class="relative">
                    <i class="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input type="text" oninput="filterSurah(this.value)" placeholder="Cari Surah (Contoh: Yasin, Al-Kahfi)..." 
                        class="w-full pl-12 pr-4 py-3 bg-slate-100 dark:bg-darkSurface border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary shadow-sm transition-all text-slate-800 dark:text-white placeholder-slate-400">
                </div>
            </div>

            <!-- Grid Container -->
            <div id="surah-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <!-- List rendered via JS -->
            </div>
        </div>
    `;

    // Render Initial List
    renderSurahList(allSurahs);

  } catch (error) {
    console.error(error);
    container.innerHTML = `
            <div class="text-center text-red-500 dark:text-red-400 p-4">
                <i class="fas fa-exclamation-triangle text-2xl mb-2"></i>
                <p>Gagal memuat data Al-Qur'an. Periksa koneksi internet Anda.</p>
            </div>
        `;
  }
}

// Fungsi Render List Surah
function renderSurahList(surahs) {
    const grid = document.getElementById('surah-grid');
    if (!grid) return;

    if (surahs.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-10 opacity-50">
                <i class="fas fa-search text-4xl mb-3 text-slate-400"></i>
                <p class="text-slate-500 dark:text-slate-400">Surah tidak ditemukan.</p>
            </div>
        `;
        return;
    }

    let htmlContent = '';
    surahs.forEach((surah) => {
      htmlContent += `
                <button onclick="openSurah(${surah.id}, '${surah.name_simple}', '${surah.name_arabic}', ${surah.verses_count})" class="bg-white/80 dark:bg-darkSurface/80 backdrop-blur-sm p-5 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 flex justify-between items-center border border-slate-100 dark:border-slate-700 hover:border-primary/30 h-full group w-full text-left relative overflow-hidden card-hover">
                    <div class="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div class="flex items-center gap-4">
                        <div class="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-primary group-hover:text-white transition-all w-12 h-12 flex items-center justify-center rounded-xl font-bold text-sm shadow-inner">
                            ${surah.id}
                        </div>
                        <div>
                            <h3 class="font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors">${surah.name_simple}</h3>
                            <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">${surah.translated_name.name} • <span class="text-primary">${surah.verses_count} Ayat</span></p>
                        </div>
                    </div>
                    <div class="text-2xl font-arab text-slate-300 dark:text-slate-600 group-hover:text-primary/80 transition-colors text-right">
                        ${surah.name_arabic}
                    </div>
                </button>
            `;
    });
    grid.innerHTML = htmlContent;
}

// Fungsi Filter
window.filterSurah = function(keyword) {
    const lower = keyword.toLowerCase();
    const filtered = allSurahs.filter(s => 
        s.name_simple.toLowerCase().includes(lower) || 
        s.translated_name.name.toLowerCase().includes(lower) ||
        s.id.toString() === lower
    );
    renderSurahList(filtered);
};

// Fungsi Membuka Detail Surah (Arab, Latin, Arti)
window.openSurah = async function(id, nameSimple, nameArabic, verseCount) {
    if (!quranContainer) return;

    // Loading State Detail
    quranContainer.innerHTML = `
        <div class="text-center mt-20">
            <i class="fas fa-book-open fa-spin text-primary text-4xl mb-4"></i>
            <h3 class="text-xl font-bold text-primary dark:text-white">Membuka QS. ${nameSimple}...</h3>
            <p class="text-gray-500 dark:text-gray-400 text-sm">Memuat ayat, latin, dan terjemahan</p>
        </div>
    `;

    try {
        // Fetch Ayat, Terjemahan (ID 33), dan Transliterasi per kata
        const res = await fetch(`https://api.quran.com/api/v4/verses/by_chapter/${id}?language=id&fields=text_uthmani&translations=33&words=true&word_fields=transliteration&per_page=300`);
        const data = await res.json();
        const verses = data.verses;

        let html = `
            <div class="pb-40 fade-in-up">
                <!-- Header Detail -->
                <div class="sticky top-20 z-30 bg-background/80 dark:bg-dark/80 backdrop-blur-xl py-4 border-b border-slate-200/50 dark:border-slate-700/50 mb-6 flex items-center gap-4 rounded-b-2xl px-2">
                    <button onclick="renderQuran(document.getElementById('main-content'))" class="w-10 h-10 rounded-full bg-white dark:bg-darkSurface shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-all">
                        <i class="fas fa-arrow-left"></i>
                    </button>
                    <div>
                        <h2 class="text-xl font-bold text-slate-800 dark:text-white">${nameSimple} <span class="font-arab text-2xl ml-2 text-primary">(${nameArabic})</span></h2>
                        <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">${verseCount} Ayat • Terjemahan & Latin</p>
                    </div>
                </div>

                <!-- Bismillah (Kecuali At-Taubah / Surah 9) -->
                ${id !== 9 ? `
                <div class="text-center mb-8 mt-4">
                    <p class="font-arab text-3xl text-primary leading-loose">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>
                </div>` : ''}

                <!-- Daftar Ayat -->
                <div class="space-y-6">
        `;

        verses.forEach(verse => {
            // Susun Latin dari per-kata
            const latinText = verse.words
                .map(w => w.transliteration ? w.transliteration.text : '')
                .filter(t => t) // Hapus yang kosong
                .join(' ');

            const translation = verse.translations[0].text;
            const verseNumber = verse.verse_key.split(':')[1];

            html += `
                <div class="bg-white dark:bg-darkSurface p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden group hover:shadow-lg hover:border-primary/30 transition-all duration-300">
                    <!-- Nomor Ayat -->
                    <div class="absolute top-0 left-0 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-4 py-2 rounded-br-2xl text-sm font-bold font-mono group-hover:bg-primary group-hover:text-white transition-colors">
                        ${verseNumber}
                    </div>

                    <!-- Arab -->
                    <div class="text-right mb-8 mt-8 pl-2">
                        <p class="font-arab text-4xl text-slate-800 dark:text-slate-100 leading-[2.2] tracking-wide">${verse.text_uthmani}</p>
                    </div>

                    <!-- Latin & Arti -->
                    <div class="space-y-3 border-t border-dashed border-slate-200 dark:border-slate-700 pt-5">
                        <div>
                            <span class="text-[10px] uppercase tracking-wider text-primary font-bold bg-primary/5 px-2 py-0.5 rounded">Latin</span>
                            <p class="text-sm text-slate-600 dark:text-slate-300 font-medium italic leading-relaxed mt-1">"${latinText}"</p>
                        </div>
                        <div>
                            <span class="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold">Arti</span>
                            <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">${translation}</p>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `</div></div>`;
        quranContainer.innerHTML = html;

        // Scroll ke atas
        window.scrollTo(0, 0);

    } catch (e) {
        console.error(e);
        quranContainer.innerHTML = `
            <div class="text-center text-red-500 p-10">
                <p>Gagal memuat ayat. Silakan coba lagi.</p>
                <button onclick="renderQuran(quranContainer)" class="mt-4 text-primary underline">Kembali</button>
            </div>
        `;
    }
};
