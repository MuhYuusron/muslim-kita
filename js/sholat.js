async function renderSholat(container) {
  stopClock(); // Hentikan jam sebelumnya jika ada
  // Skeleton Loading (Agar terlihat pro saat loading)
  container.innerHTML = `
        <div class="animate-pulse space-y-4 fade-in-up">
            <div class="h-40 bg-gray-200 dark:bg-gray-800 rounded-3xl w-full"></div>
            <div class="space-y-2">
                <div class="h-16 bg-white dark:bg-darkSurface rounded-2xl w-full"></div>
                <div class="h-16 bg-white dark:bg-darkSurface rounded-2xl w-full"></div>
            </div>
        </div>
    `;

  try {
    const res = await fetch(
      "https://api.aladhan.com/v1/timingsByCity?city=Jakarta&country=Indonesia&method=20",
    );
    const data = await res.json();
    const t = data.data.timings;
    const date = data.data.date;
    
    // Data Tanggal
    const hijriDate = `${date.hijri.day} ${date.hijri.month.en} ${date.hijri.year}`;
    
    const g = date.gregorian;
    const dateObj = new Date(g.year, g.month.number - 1, g.day);
    const gregorianDate = dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // Logika Penentuan Waktu Sholat Berikutnya (Real-time)
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const prayers = [
        { key: 'Fajr', name: 'Subuh' },
        { key: 'Dhuhr', name: 'Dzuhur' },
        { key: 'Asr', name: 'Ashar' },
        { key: 'Maghrib', name: 'Maghrib' },
        { key: 'Isha', name: 'Isya' }
    ];

    let nextPrayerName = "Subuh"; // Default ke Subuh (besok) jika sudah lewat Isya
    let nextPrayerTime = t.Fajr;
    
    // Cari waktu sholat pertama yang menitnya lebih besar dari sekarang
    const upcoming = prayers.find(p => {
        const [h, m] = t[p.key].split(':').map(Number);
        return (h * 60 + m) > currentMinutes;
    });

    if (upcoming) {
        nextPrayerName = upcoming.name;
        nextPrayerTime = t[upcoming.key];
    }

    container.innerHTML = `
            <div class="fade-in-up pb-40 max-w-5xl mx-auto">
                <!-- Header Card (Responsive: Stack di HP, Side-by-side di Desktop) -->
                <div class="grid md:grid-cols-2 gap-6 mb-8">
                    <div class="bg-gradient-to-br from-primary via-[#6D28D9] to-[#4C1D95] p-6 md:p-8 rounded-[2rem] shadow-glow-strong text-white relative overflow-hidden flex flex-col justify-between min-h-[200px] md:min-h-[220px] border border-white/10 group">
                        <!-- Decorative Circles -->
                        <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                        <div class="absolute bottom-0 left-0 w-40 h-40 bg-secondary/20 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>

                        <div class="relative z-10">
                            <div class="flex justify-between items-start">
                                <div class="space-y-1 relative z-10">
                                    <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-[10px] md:text-xs font-medium text-secondary mb-2">
                                        <span class="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-secondary animate-pulse"></span>
                                        Menuju Sholat
                                    </div>
                                    <h2 class="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-white/80 leading-tight">${nextPrayerName}</h2>
                                    <p class="text-2xl md:text-3xl font-mono text-white/90 tracking-wider mt-1">${nextPrayerTime}</p>
                                </div>
                                <div class="text-right relative z-10">
                                    <div id="realtime-clock" class="text-sm md:text-xl font-bold font-mono bg-black/20 px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl backdrop-blur-md border border-white/10 shadow-sm whitespace-nowrap">00:00:00</div>
                                </div>
                            </div>
                            
                            <div class="mt-8 pt-6 border-t border-white/10 flex justify-between items-end">
                                <div>
                                    <p class="font-medium text-lg text-white/90">${gregorianDate}</p>
                                    <p class="text-secondary/80 text-sm font-medium mt-1"><i class="fas fa-moon mr-1"></i> ${hijriDate} H</p>
                                </div>
                                <i class="fas fa-mosque text-6xl text-white/5 absolute bottom-4 right-4 transform group-hover:scale-110 transition-transform duration-700"></i>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Info Lokasi & Quote (Visible on Desktop) -->
                    <div class="hidden md:flex bg-white/60 dark:bg-darkSurface/60 backdrop-blur-xl rounded-[2rem] p-8 shadow-sm border border-white/40 dark:border-white/5 flex-col justify-center items-center text-center relative overflow-hidden">
                         <div class="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"></div>
                         <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary text-2xl animate-bounce-small">
                            <i class="fas fa-map-marker-alt"></i>
                         </div>
                         <h3 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Jakarta, Indonesia</h3>
                         <p class="text-slate-500 dark:text-slate-400 mt-2">"Sesungguhnya shalat itu adalah fardhu yang ditentukan waktunya atas orang-orang yang beriman."</p>
                         <span class="text-xs font-bold text-primary mt-3 bg-primary/10 px-3 py-1 rounded-full">(QS. An-Nisa: 103)</span>
                    </div>
                </div>

                <!-- Menu Cari Masjid -->
                <button onclick="findNearestMosque()" class="w-full bg-white/80 dark:bg-darkSurface/80 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 text-slate-800 dark:text-white font-bold mb-8 hover:bg-white dark:hover:bg-darkSurface transition-all group card-hover relative overflow-hidden">
                    <div class="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
                            <i class="fas fa-map-location-dot text-xl"></i>
                        </div>
                        <div class="text-left">
                            <span class="block text-lg group-hover:text-primary transition-colors">Cari Masjid Terdekat</span>
                            <span class="text-xs text-slate-500 dark:text-slate-400 font-normal">Temukan tempat ibadah di sekitar Anda</span>
                        </div>
                    </div>
                    <div class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all">
                        <i class="fas fa-arrow-right text-sm"></i>
                    </div>
                </button>

                <h3 class="font-bold text-slate-700 dark:text-slate-200 mb-4 px-1 flex items-center gap-2"><i class="far fa-calendar-alt text-primary"></i> Jadwal Hari Ini</h3>
                <div class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
                    ${renderTimeRow("Subuh", t.Fajr, "fa-cloud-sun")}
                    ${renderTimeRow("Dzuhur", t.Dhuhr, "fa-sun")}
                    ${renderTimeRow("Ashar", t.Asr, "fa-cloud")}
                    ${renderTimeRow("Maghrib", t.Maghrib, "fa-moon")}
                    ${renderTimeRow("Isya", t.Isha, "fa-star")}
                </div>
            </div>
        `;
        
    startClock();
  } catch (e) {
    console.error(e);
    container.innerHTML = "Gagal memuat data.";
  }
}

let clockInterval;

function startClock() {
    const update = () => {
        const now = new Date();
        const clockEl = document.getElementById('realtime-clock');
        if (clockEl) {
            clockEl.innerText = now.toLocaleTimeString('id-ID', { hour12: false });
        }
    };
    update();
    clockInterval = setInterval(update, 1000);
}

function stopClock() {
    if (clockInterval) clearInterval(clockInterval);
}

// Fungsi Cari Masjid dengan GPS
window.findNearestMosque = function() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            // Buka Google Maps dengan query masjid/mushola di koordinat user
            window.open(`https://www.google.com/maps/search/masjid+mushola+terdekat/@${lat},${lng},15z`, '_blank');
        }, (error) => {
            // Fallback jika GPS dimatikan/ditolak
            alert("Izin lokasi tidak aktif. Membuka pencarian umum.");
            window.open(`https://www.google.com/maps/search/masjid+mushola+terdekat`, '_blank');
        });
    } else {
        window.open(`https://www.google.com/maps/search/masjid+mushola+terdekat`, '_blank');
    }
}

function renderTimeRow(name, time, icon) {
  return `
        <div class="bg-white/70 dark:bg-darkSurface/70 backdrop-blur-sm p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center card-hover hover:border-primary/30 transition-all cursor-default group">
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-lg bg-primary/5 dark:bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 flex-shrink-0 flex items-center justify-center text-sm">
                    <i class="fas ${icon}"></i>
                </div>
                <span class="font-bold text-slate-700 dark:text-slate-200 text-xs md:text-sm whitespace-nowrap">${name}</span>
            </div>
            <span class="font-bold text-slate-800 dark:text-slate-100 font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md text-xs md:text-sm whitespace-nowrap ml-1 group-hover:bg-primary/10 group-hover:text-primary transition-colors">${time}</span>
        </div>
    `;
}
