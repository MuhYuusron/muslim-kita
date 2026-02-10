// Global variables
let qiblaBearing = 295; // Default Jakarta
let userLocation = null;

function renderKiblat(container) {
  container.innerHTML = `
        <div class="flex flex-col items-center justify-center min-h-[70vh] fade-in-up pb-40">
            <!-- Info Header -->
            <div class="text-center mb-10 space-y-1">
                <h2 class="text-2xl font-bold text-primary dark:text-white">Arah Kiblat</h2>
                <p id="location-text" class="text-sm text-slate-500 dark:text-slate-400">Mendeteksi lokasi...</p>
                <div class="flex justify-center gap-4 text-xs font-mono mt-2">
                    <span id="qibla-degree" class="bg-primary/10 text-primary dark:text-secondary px-3 py-1 rounded-lg font-bold">--°</span>
                    <span id="qibla-distance" class="bg-secondary/10 text-secondary px-3 py-1 rounded-lg font-bold">-- km</span>
                </div>
            </div>

            <!-- Compass Container -->
            <div class="relative w-72 h-72 flex items-center justify-center">
                <!-- Fixed Indicator (Top) -->
                <div class="absolute -top-6 z-20 text-secondary text-4xl drop-shadow-lg animate-bounce-small">
                    <i class="fas fa-caret-down"></i>
                </div>

                <!-- Rotating Compass Dial -->
                <div id="compass-dial" class="w-full h-full rounded-full border-4 border-slate-200 dark:border-slate-700 bg-white dark:bg-darkSurface shadow-2xl relative transition-transform duration-200 ease-out flex items-center justify-center">
                    
                    <!-- Cardinal Points -->
                    <span class="absolute top-2 text-red-500 font-bold text-lg">U</span>
                    <span class="absolute bottom-2 text-slate-400 font-bold">S</span>
                    <span class="absolute right-3 text-slate-400 font-bold">T</span>
                    <span class="absolute left-3 text-slate-400 font-bold">B</span>

                    <!-- Degree Marks (Simplified) -->
                    <div class="absolute inset-2 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-full opacity-50"></div>

                    <!-- Kaaba Icon Container (Rotated to Qibla Angle) -->
                    <div id="kaaba-pointer" class="absolute w-full h-full flex justify-center transition-transform duration-500" style="transform: rotate(0deg);">
                        <div class="absolute -top-5 bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center shadow-glow border-2 border-white dark:border-darkSurface z-10">
                            <i class="fas fa-kaaba text-xl"></i>
                        </div>
                        <!-- Line to Center -->
                        <div class="h-1/2 w-0.5 bg-primary/30 absolute top-0 origin-bottom"></div>
                    </div>
                    
                    <!-- Center Dot -->
                    <div class="w-4 h-4 bg-slate-300 dark:bg-slate-600 rounded-full z-20 border-2 border-white dark:border-darkSurface"></div>
                </div>
            </div>

            <!-- Instructions -->
            <div class="mt-12 text-center px-6 max-w-xs">
                <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    <i class="fas fa-mobile-alt mr-2 animate-pulse"></i>
                    Putar badan hingga ikon <b>Ka'bah</b> sejajar dengan panah emas di atas.
                </p>
                
                <button onclick="requestPermission()" class="bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold shadow-lg active:scale-95 transition hover:bg-[#4C1D95] w-full">
                    <i class="fas fa-compass mr-2"></i> Kalibrasi / Izinkan Kompas
                </button>
            </div>
        </div>
    `;

  startQiblaFinder();
}

function startQiblaFinder() {
    // 1. Get Location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(successLocation, errorLocation);
    } else {
        updateUI(295, "Jakarta (Default)", 7900);
    }

    // 2. Init Compass Listener
    initCompassListener();
}

function successLocation(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    userLocation = { lat, lng };

    // Calculate Qibla
    const qibla = calculateQibla(lat, lng);
    const distance = calculateDistance(lat, lng, 21.422487, 39.826206); // Mecca coords

    updateUI(qibla, "Lokasi Terdeteksi", distance);
}

function errorLocation() {
    updateUI(295, "Gagal mendeteksi lokasi", 7900);
}

function calculateQibla(lat, lng) {
    const PI = Math.PI;
    const latk = 21.422487 * PI / 180.0;
    const longk = 39.826206 * PI / 180.0;
    const phi = lat * PI / 180.0;
    const lambda = lng * PI / 180.0;
    
    const y = Math.sin(longk - lambda);
    const x = Math.cos(phi) * Math.tan(latk) - Math.sin(phi) * Math.cos(longk - lambda);
    let qibla = Math.atan2(y, x) * 180.0 / PI;
    
    return (qibla + 360) % 360;
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const d = R * c; // Distance in km
    return Math.round(d);
}

function deg2rad(deg) {
  return deg * (Math.PI/180)
}

function updateUI(bearing, locText, dist) {
    qiblaBearing = bearing;
    document.getElementById('location-text').innerText = locText;
    document.getElementById('qibla-degree').innerText = bearing.toFixed(1) + "°";
    document.getElementById('qibla-distance').innerText = dist.toLocaleString() + " km";

    // Update Kaaba Icon Position on the Dial
    const kaabaPointer = document.getElementById('kaaba-pointer');
    if(kaabaPointer) {
        kaabaPointer.style.transform = `rotate(${bearing}deg)`;
    }
}

function initCompassListener() {
    if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', (event) => {
            let heading = 0;

            // iOS support
            if(event.webkitCompassHeading) {
                heading = event.webkitCompassHeading;
            } else if (event.alpha !== null) {
                // Android: alpha is 0 at North, increases counter-clockwise
                // We need clockwise heading from North
                heading = 360 - event.alpha; 
            }

            const compassDial = document.getElementById('compass-dial');
            if (compassDial) {
                // Rotate the dial so North points to North
                // If heading is 90 (East), we want N to be at -90 (Left).
                compassDial.style.transform = `rotate(-${heading}deg)`;
            }
        }, true);
    }
}

// Fungsi khusus untuk meminta izin di iPhone (iOS 13+)
function requestPermission() {
  if (typeof DeviceOrientationEvent.requestPermission === "function") {
    DeviceOrientationEvent.requestPermission()
      .then((permissionState) => {
        if (permissionState === "granted") {
          initCompassListener();
          alert("Kompas berhasil diaktifkan!");
        } else {
          alert("Izin ditolak. Kompas tidak dapat berjalan.");
        }
      })
      .catch(console.error);
  } else {
    // Untuk Android (biasanya otomatis jalan)
    alert("Sensor sudah aktif atau perangkat tidak mendukung.");
    initCompassListener();
  }
}
