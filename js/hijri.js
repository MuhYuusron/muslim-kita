// Global variables to keep track of the currently displayed Gregorian month and year for the Hijri calendar
let currentHijriGregorianMonth;
let currentHijriGregorianYear;

async function renderHijri(container) {
    const today = new Date(); // Get today's date for highlighting

    // Initialize or update currentHijriGregorianMonth/Year if not set or navigating
    if (currentHijriGregorianMonth === undefined || currentHijriGregorianYear === undefined) {
        currentHijriGregorianMonth = today.getMonth() + 1;
        currentHijriGregorianYear = today.getFullYear();
    }

    container.innerHTML = `
        <div class="text-center mt-10">
            <i class="fas fa-circle-notch fa-spin text-primary text-3xl"></i>
            <p class="text-gray-500 dark:text-gray-400 mt-2">Memuat Kalender...</p>
        </div>
    `;

    try {
        // Menggunakan API Aladhan untuk konversi kalender Gregorian ke Hijriah satu bulan penuh
        const res = await fetch(`https://api.aladhan.com/v1/gToHCalendar/${currentHijriGregorianMonth}/${currentHijriGregorianYear}`);
        const data = await res.json();
        const days = data.data;

        // Ambil info bulan Hijriah dari data pertama
        const hijriMonthName = days[0].hijri.month.en;
        const hijriYear = days[0].hijri.year;
        
        // Gregorian date for the displayed month
        const displayedGregorianDate = new Date(currentHijriGregorianYear, currentHijriGregorianMonth - 1, 1);

        let calendarHTML = `
            <div class="pb-40 max-w-4xl mx-auto fade-in-up">
                <div class="bg-white/80 dark:bg-darkSurface/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-lg border border-white/20 dark:border-white/5 mb-8 text-center relative overflow-hidden">
                    <div class="flex justify-between items-center mb-4">
                        <button onclick="navigateHijri(-1, 'month')" class="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all"><i class="fas fa-chevron-left"></i></button>
                        <h2 class="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">${hijriMonthName} <span class="text-primary">${hijriYear} H</span></h2>
                        <button onclick="navigateHijri(1, 'month')" class="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all"><i class="fas fa-chevron-right"></i></button>
                    </div>
                    <p class="text-slate-500 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-800 inline-block px-4 py-1 rounded-full text-sm">${displayedGregorianDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</p>
                    <div class="flex justify-center items-center mt-4 gap-4">
                        <button onclick="navigateHijri(-1, 'year')" class="text-xs text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-white transition-colors"><i class="fas fa-angle-double-left mr-1"></i>Tahun</button>
                        <button onclick="navigateHijri(0, 'today')" class="text-xs text-primary dark:text-secondary hover:underline transition-colors">Hari Ini</button>
                        <button onclick="navigateHijri(1, 'year')" class="text-xs text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-white transition-colors">Tahun<i class="fas fa-angle-double-right ml-1"></i></button>
                    </div>
                </div>

                <div class="grid grid-cols-7 gap-2 mb-4 text-center font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-widest">
                    <div>Min</div><div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div>
                </div>

                <div class="grid grid-cols-7 gap-2">
        `;

        // Padding untuk hari kosong di awal bulan (jika tanggal 1 bukan hari Minggu)
        // API Aladhan mengembalikan array days sesuai tanggal masehi (0 = tgl 1, dst)
        // Kita perlu tahu hari apa tanggal 1 Masehi bulan ini jatuh
        const firstDayIndex = new Date(currentHijriGregorianYear, currentHijriGregorianMonth - 1, 1).getDay(); // 0 = Sunday
        
        for(let i = 0; i < firstDayIndex; i++) {
            calendarHTML += `<div class="aspect-square"></div>`;
        }

        days.forEach(day => {
            const isToday = parseInt(day.gregorian.day) === today.getDate() &&
                            parseInt(day.gregorian.month.number) === today.getMonth() + 1 &&
                            parseInt(day.gregorian.year) === today.getFullYear();
            const activeClass = isToday ? 'bg-gradient-to-br from-primary to-[#6D28D9] text-white shadow-lg shadow-primary/40 scale-110 z-10 border-none' : 'bg-white dark:bg-darkSurface text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:scale-105';
            
            calendarHTML += `
                <div class="aspect-square rounded-2xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-700 ${activeClass} transition-all duration-300 relative cursor-default">
                    <span class="text-lg font-bold">${day.hijri.day}</span>
                    <span class="text-[10px] opacity-70 dark:opacity-50 absolute bottom-1">${day.gregorian.day}</span>
                </div>
            `;
        });

        calendarHTML += `</div></div>`;
        container.innerHTML = calendarHTML;

    } catch (e) {
        container.innerHTML = `<div class="text-center text-red-500 p-10">Gagal memuat kalender.</div>`;
    }
}

// Fungsi navigasi untuk kalender Hijriah
window.navigateHijri = function(offset, unit) {
    const container = document.getElementById('main-content');

    let newMonth = currentHijriGregorianMonth;
    let newYear = currentHijriGregorianYear;

    if (unit === 'month') {
        newMonth += offset;
        if (newMonth > 12) {
            newMonth = 1;
            newYear++;
        } else if (newMonth < 1) {
            newMonth = 12;
            newYear--;
        }
    } else if (unit === 'year') {
        newYear += offset;
    } else if (unit === 'today') {
        const today = new Date();
        newMonth = today.getMonth() + 1;
        newYear = today.getFullYear();
    }
    currentHijriGregorianMonth = newMonth;
    currentHijriGregorianYear = newYear;
    renderHijri(container);
};