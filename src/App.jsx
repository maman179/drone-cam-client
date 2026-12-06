import { useEffect, useState, useCallback } from "react";
import {
  Camera,
  Search,
  RefreshCw,
  Maximize,
  Monitor,
  Grid2X2,
  LayoutGrid,
  Wifi,
  WifiOff,
  Video,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const API_KEY = import.meta.env.VITE_API_KEY;
const MEDIAMTX_URL = import.meta.env.VITE_MEDIAMTX_URL;

function App() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [grid, setGrid] = useState(4);

  // AUTO DARK / LIGHT MODE
  useEffect(() => {
    const updateTheme = () => {
      const hour = new Date().getHours();

      const isDay = hour >= 6 && hour < 18;

      document.documentElement.setAttribute(
        "data-theme",
        isDay ? "light" : "dark",
      );
    };

    updateTheme();

    // Periksa setiap menit
    const timer = setInterval(updateTheme, 60000);

    return () => clearInterval(timer);
  }, []);

  const fetchCameras = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/cameras`, {
        headers: {
          "X-API-KEY": API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Gagal mengambil data kamera");
      }

      setCameras(result.data || []);
    } catch (err) {
      console.error("Camera API Error:", err);
      setError(err.message || "Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCameras();
  }, [fetchCameras]);

  const filteredCameras = cameras.filter((camera) => {
    const keyword = search.toLowerCase();

    return (
      camera.name?.toLowerCase().includes(keyword) ||
      camera.ip?.toLowerCase().includes(keyword) ||
      String(camera.id).includes(keyword)
    );
  });

  const openFullscreen = (id) => {
    const element = document.getElementById(`camera-${id}`);

    if (element?.requestFullscreen) {
      element.requestFullscreen();
    }
  };

  const gridClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
    9: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3">
              <Camera size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                DRONE<span className="text-blue-500">CAM</span>
              </h1>
              <p className="text-xs text-slate-400">Camera Monitoring System</p>
            </div>
          </div>
          {/* SEARCH */}
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search Camera ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`hidden items-center gap-2 rounded-full border px-4 py-2 sm:flex ${
                error
                  ? "border-red-500/20 bg-red-500/10"
                  : loading
                    ? "border-yellow-500/20 bg-yellow-500/10"
                    : "border-green-500/20 bg-green-500/10"
              }`}
            >
              {error ? (
                <WifiOff size={16} className="text-red-400" />
              ) : (
                <Wifi
                  size={16}
                  className={
                    loading ? "animate-pulse text-yellow-400" : "text-green-400"
                  }
                />
              )}
              <span
                className={`text-xs font-semibold ${
                  error
                    ? "text-red-400"
                    : loading
                      ? "text-yellow-400"
                      : "text-green-400"
                }`}
              >
                {error
                  ? "DISCONNECTED"
                  : loading
                    ? "CONNECTING TO SERVER"
                    : "CONNECTED"}
              </span>
            </div>

            {/* GRID DROPDOWN */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">Grid Mode:</span>
              <select
                value={grid}
                onChange={(e) => setGrid(Number(e.target.value))}
                className="cursor-pointer rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition hover:border-blue-500 focus:border-blue-500"
              >
                <option value={1}>1 Camera</option>
                <option value={2}>2 Camera</option>
                <option value={4}>4 Camera</option>
                <option value={9}>9 Camera</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="mx-auto max-w-[1800px] p-4 md:p-6">
        {/* ERROR */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            <strong>404 :</strong> {error}
            <button onClick={fetchCameras} className="ml-3 underline">
              Try Again
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw size={35} className="animate-spin text-blue-500" />
            <p className="mt-4 text-sm text-slate-400">
              Menghubungkan ke kamera...
            </p>
          </div>
        )}

        {/* CAMERA GRID */}
        {!loading && filteredCameras.length > 0 && (
          <section className={`grid ${gridClass[grid]} gap-4`}>
            {filteredCameras.map((camera) => (
              <div
                key={camera.id}
                className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition duration-300 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-950/30"
              >
                {/* VIDEO */}
                <div
                  id={`camera-${camera.id}`}
                  className="relative aspect-video bg-black"
                >
                  <iframe
                    src={`${MEDIAMTX_URL}/cam${camera.id}?autoplay=true&muted=true`}
                    title={camera.name || `Camera ${camera.id}`}
                    className="absolute inset-0 h-full w-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />

                  {/* FULLSCREEN BUTTON */}
                  <button
                    onClick={() => openFullscreen(camera.id)}
                    className="absolute right-2 top-2 z-10 rounded-lg bg-black/60 p-2 text-white opacity-0 transition hover:bg-blue-600 group-hover:opacity-100"
                    title="Fullscreen"
                  >
                    <Maximize size={17} />
                  </button>

                  <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-[10px] text-green-400">
                    {camera.name}
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredCameras.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-700 py-20 text-center">
            <Camera size={45} className="mx-auto text-slate-600" />

            <h3 className="mt-4 font-semibold text-slate-300">
              Kamera tidak ditemukan
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Belum ada kamera atau pencarian tidak menemukan hasil.
            </p>
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-10 border-t border-slate-800 py-5 text-center text-xs text-slate-600">
          DRONECAM MONITORING SYSTEM © 2026
        </footer>
      </main>
    </div>
  );
}

export default App;
