function router(page) {
  // Scroll ke paling atas setiap kali pindah menu
  window.scrollTo(0, 0);

  const content = document.getElementById("main-content");
  const subtitle = document.getElementById("app-subtitle");

  // Cleanup: Hentikan jam jika pindah dari halaman sholat
  if (typeof stopClock === 'function') {
      stopClock();
  }

  // Reset Navigasi (Hapus class active dari semua tombol)
  document
    .querySelectorAll(".nav-item")
    .forEach((el) => el.classList.remove("active"));

  // Tambahkan class active ke tombol yang diklik
  const activeBtn = document.getElementById(`nav-${page}`);
  if (activeBtn) activeBtn.classList.add("active");

  // Ubah Konten & Judul Header
  switch (page) {
    case "sholat":
      subtitle.innerText = "Waktu Sholat & Imsakiyah";
      renderSholat(content);
      break;
    case "zakat":
      subtitle.innerText = "Kalkulator Zakat Maal";
      renderZakat(content);
      break;
    case "quran":
      subtitle.innerText = "Baca Al-Qur'an Digital";
      renderQuran(content);
      break;
    case "kiblat":
      subtitle.innerText = "Arah Kiblat Akurat";
      renderKiblat(content);
      break;
    case "hijri":
      subtitle.innerText = "Kalender Hijriah";
      renderHijri(content);
      break;
  }
}

function applyTheme(theme) {
    const themeIcon = document.getElementById('theme-icon');
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        if (themeIcon) themeIcon.className = 'fas fa-moon text-sm';
    } else {
        document.documentElement.classList.remove('dark');
        if (themeIcon) themeIcon.className = 'fas fa-sun text-sm';
    }
}

function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    const newTheme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
}

// Inisialisasi saat aplikasi dimuat
window.onload = () => {
    // Terapkan tema dari localStorage atau preferensi sistem
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(savedTheme);

    router("sholat");
    
    // Hilangkan Loading Screen setelah 2.5 detik
    setTimeout(() => {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none';
            setTimeout(() => loader.remove(), 500);
        }
    }, 2500);
};
