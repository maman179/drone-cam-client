import { useEffect, useState, useCallback, useMemo } from "react";

import {
  User,
  Cctv,
  ChevronDown,
  ChevronRight,
  MonitorPlay,
  RefreshCw,
  Maximize,
} from "lucide-react";

// Components
import Topbar from "../components/Topbar";

// Services
import { getGroups } from "../services/cameraService";
import { logout } from "../services/authService";

// Utils
import { updateTheme, getGreeting } from "../utils/darkmode";
import {
  groupCamerasByAccount,
  filterCameras,
  countCameras,
} from "../utils/dashboardUtils";
import { openFullscreen } from "../utils/fullscreen";

// Environment
const MEDIAMTX_URL = import.meta.env.VITE_MEDIAMTX_URL;

export default function Dashboard({ user }) {
  // STATE
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [grid, setGrid] = useState(4);
  const [expanded, setExpanded] = useState({});
  const [currentTime, setCurrentTime] = useState(new Date());

  // UPDATE WAKTU SETIAP MENIT
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // DARK / LIGHT MODE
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

      const result = await getGroups();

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
  const toggleAccount = (account) => {
    setExpanded((prev) => ({
      ...prev,
      [account]: !prev[account],
    }));
  };

  // GROUP CAMERA BY ACCOUNT
  const accountGroups = useMemo(() => {
    return groupCamerasByAccount(groups);
  }, [groups]);

  // FILTER CAMERA
  const filteredAccountGroups = useMemo(() => {
    return filterCameras(accountGroups, search);
  }, [accountGroups, search]);

  // TOTAL CAMERA
  const totalCamera = countCameras(accountGroups);

  // GRID MODE
  const gridClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
    9: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("LOGOUT ERROR:", error);
    } finally {
      window.location.href = "/";
    }
  };

  // RENDER
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* TOPBAR */}
      <Topbar
        title="Dashboard Monitoring"
        search={search}
        setSearch={setSearch}
        loading={loading}
        error={error}
        onRefresh={fetchGroups}
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-6">
        {/* GREETING USER */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <User size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                {getGreeting()}, {user?.username || "Pengguna"}
              </h2>
            </div>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            <p className="font-semibold">Gagal memuat data kamera</p>

            <p className="mt-1 text-sm">{error}</p>

            <button
              onClick={fetchGroups}
              className="mt-3 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              Coba Lagi
            </button>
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
            {/* HEADER */}
            <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
              <Cctv className="text-blue-500" size={22} />
              Terdaftar {totalCamera} Camera CCTV
            </h3>

            {/* ACCOUNT LIST */}
            {filteredAccountGroups.map(([account, cameras]) => (
              <div key={account} className="mb-4">
                {/* ACCOUNT HEADER */}
                <button
                  onClick={() => toggleAccount(account)}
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

                {/* CAMERA LIST */}
                {expanded[account] && (
                  <div className="ml-4 mt-3 border-l border-slate-700 pl-4 sm:ml-8">
                    <div className={`grid ${gridClass[grid]} gap-4`}>
                      {cameras.map((camera, index) => (
                        <div
                          key={`${camera.groupId}-${camera._id}-${index}`}
                          className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
                        >
                          {/* CAMERA HEADER */}
                          <div className="flex items-center justify-between gap-2 border-b border-slate-700 p-3">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-bold tracking-wider text-red-500 shadow-sm shadow-red-500/20">
                                <Cctv
                                  size={15}
                                  className="shrink-0 text-green-500"
                                />
                                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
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

                          {/* CAMERA INFORMATION */}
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

            {/* EMPTY STATE */}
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
