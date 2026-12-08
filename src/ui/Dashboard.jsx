import { updateTheme } from "../public/js/darkmode.js";
import { useEffect, useState, useCallback } from "react";

import {
  Folder,
  User,
  Camera,
  Cctv,
  ChevronDown,
  ChevronRight,
  MonitorPlay,
  Search,
  RefreshCw,
  Wifi,
  WifiOff,
  Maximize,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const API_KEY = import.meta.env.VITE_API_KEY;
const MEDIAMTX_URL = import.meta.env.VITE_MEDIAMTX_URL;

export default function Dashboard() {
  const [groups, setGroups] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [grid, setGrid] = useState(4);

  const [expanded, setExpanded] = useState({});

  // AUTO DARK / LIGHT MODE
  useEffect(() => {
    updateTheme();

    const timer = setInterval(updateTheme, 60000);

    return () => clearInterval(timer);
  }, []);

  // FETCH GROUP CAMERA
  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/groups`, {
        headers: {
          "X-API-KEY": API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Gagal mengambil data Group Camera");
      }

      setGroups(result.data || []);
    } catch (err) {
      console.error("Gagal mengambil Group:", err);
      setError(err.message || "Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  // TOGGLE ACCOUNT
  const toggle = (key) => {
    setExpanded((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // KELOMPOKKAN KAMERA BERDASARKAN AKUN
  const accountGroups = {};

  groups.forEach((group) => {
    (group.cameras || []).forEach((camera) => {
      const account = camera.account || "Tidak diketahui";

      if (!accountGroups[account]) {
        accountGroups[account] = [];
      }

      accountGroups[account].push({
        ...camera,
        groupName: group.name,
        groupId: group._id,
      });
    });
  });

  // FILTER SEARCH
  const filteredAccountGroups = Object.entries(accountGroups)
    .map(([account, cameras]) => {
      const filteredCameras = cameras.filter((camera) => {
        const keyword = search.toLowerCase();

        return (
          camera.name?.toLowerCase().includes(keyword) ||
          camera.ip?.toLowerCase().includes(keyword) ||
          camera.account?.toLowerCase().includes(keyword) ||
          camera.groupName?.toLowerCase().includes(keyword) ||
          String(camera.id).includes(keyword)
        );
      });

      return [account, filteredCameras];
    })
    .filter(([account, cameras]) => cameras.length > 0);

  // GRID MODE
  const gridClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
    9: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  };

  // FULLSCREEN CAMERA
  const openFullscreen = (id) => {
    const element = document.getElementById(`camera-${id}`);

    if (element?.requestFullscreen) {
      element.requestFullscreen();
    }
  };

  // TOTAL CAMERA
  const totalCamera = Object.values(accountGroups).reduce(
    (total, cameras) => total + cameras.length,
    0,
  );

  // RETURN
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* TOPBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-4 px-4 py-4">
          {/* LOGO */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3">
              <Camera size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                CAMERA<span className="text-blue-500">CCTV</span>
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
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none transition focus:border-blue-500"
            />
          </div>

          {/* STATUS DAN GRID */}
          <div className="flex flex-wrap items-center gap-3">
            {/* STATUS SERVER */}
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

            {/* REFRESH */}
            <button
              onClick={fetchGroups}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold transition hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />

              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      {/* END TOPBAR */}
      <main className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-6">
        {/* ERROR */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
            <RefreshCw
              size={30}
              className="mx-auto mb-3 animate-spin text-blue-500"
            />

            <p className="text-slate-400">Memuat Group Camera...</p>
          </div>
        )}

        {/* GROUP CAMERA TREE */}
        {!loading && !error && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-sm">
            <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
              <Folder className="text-blue-500" size={22} />
              Daftar Camera
            </h3>

            {filteredAccountGroups.map(([account, cameras]) => (
              <div key={account} className="mb-4">
                {/* AKUN */}
                <button
                  onClick={() => toggle(account)}
                  className="flex w-full items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3 text-left transition hover:border-blue-500/50 hover:bg-slate-800"
                >
                  {expanded[account] ? (
                    <ChevronDown size={18} />
                  ) : (
                    <ChevronRight size={18} />
                  )}

                  <User size={19} className="text-blue-500" />

                  <span className="font-semibold">{account}</span>

                  <span className="ml-auto text-xs text-slate-400">
                    {cameras.length} kamera
                  </span>
                </button>

                {/* KAMERA */}
                {expanded[account] && (
                  <div className="ml-4 mt-3 border-l border-slate-700 pl-4 sm:ml-8">
                    <div className={`grid ${gridClass[grid]} gap-4`}>
                      {cameras.map((camera, index) => (
                        <div
                          key={`${camera.groupId}-${camera._id}-${index}`}
                          className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
                        >
                          {/* HEADER KAMERA */}
                          <div className="flex items-center justify-between gap-2 border-b border-slate-700 p-3">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-bold tracking-wider text-red-500 shadow-sm shadow-red-500/20">
                                <Cctv
                                  size={15}
                                  className="shrink-0 text-green-500"
                                />
                                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]"></span>
                                LIVE
                              </span>
                            </div>

                            <span className="shrink-0 rounded-full bg-blue-500/10 px-2 py-1 text-xs text-blue-400">
                              {camera.groupName}
                            </span>
                          </div>

                          {/* LIVE CAMERA */}
                          <div
                            id={`camera-${camera.id}`}
                            className="group relative aspect-video bg-black"
                          >
                            <iframe
                              src={`${MEDIAMTX_URL}/cam${camera.id}?autoplay=true&muted=true`}
                              title={camera.name}
                              className="h-full w-full border-0"
                              allow="autoplay; fullscreen; picture-in-picture"
                              allowFullScreen
                            />

                            {/* FULLSCREEN BUTTON */}
                            <button
                              onClick={() => openFullscreen(camera.id)}
                              className="absolute right-3 top-3 rounded-lg bg-black/60 p-2 opacity-0 transition hover:bg-blue-600 group-hover:opacity-100"
                              title="Fullscreen"
                            >
                              <Maximize size={16} />
                            </button>
                          </div>

                          {/* INFORMASI KAMERA */}
                          <div className="space-y-2 p-3 text-sm">
                            <div className="flex justify-between gap-3">
                              <span className="text-slate-400">IP Address</span>

                              <span className="font-medium">{camera.ip}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* KOSONG */}
            {filteredAccountGroups.length === 0 && (
              <div className="py-12 text-center text-slate-400">
                <MonitorPlay size={40} className="mx-auto mb-3" />

                {search
                  ? "Kamera tidak ditemukan."
                  : "Belum ada kamera dalam Group."}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
