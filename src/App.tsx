import React, { useState, useEffect } from "react";
import { 
  Flame, 
  ShieldAlert, 
  Lock, 
  Mail, 
  Loader2, 
  Database, 
  HelpCircle,
  Video,
  Clapperboard,
  Sparkles
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import DashboardOverview from "./components/DashboardOverview";
import MoviesManager from "./components/MoviesManager";
import WebseriesManager from "./components/WebseriesManager";
import UsersViewer from "./components/UsersViewer";
import { Movie, Webseries, Episode, User } from "./types";

export default function App() {
  // Session Authentication state
  const [token, setToken] = useState<string | null>(localStorage.getItem("admin_token"));
  const [adminUser, setAdminUser] = useState<any | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  
  // Login Form states
  const [loginEmail, setLoginEmail] = useState("admin@masalaflix.com");
  const [loginPassword, setLoginPassword] = useState("admin123");
  const [loginError, setLoginError] = useState<string | null>(null);

  // App core states
  const [activeTab, setActiveTab] = useState("dashboard");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [webseries, setWebseries] = useState<Webseries[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [dbStatus, setDbStatus] = useState({ status: "loading", message: "Connecting to server..." });
  
  // Global loading states
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Auto-authenticate on mount if token is saved in localStorage
  useEffect(() => {
    if (token) {
      verifyTokenAndLoadData(token);
    }
  }, [token]);

  const verifyTokenAndLoadData = async (jwtToken: string) => {
    setIsLoadingData(true);
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${jwtToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminUser(data.admin);
        await loadAllData(jwtToken);
      } else {
        // Token has expired or is invalid
        handleLogout();
      }
    } catch {
      // Offline fallback / connection failed, load cache
      setDbStatus({ status: "mock-local", message: "Offline connection or failed to reach Express backend. Operating mock sessions." });
    } finally {
      setIsLoadingData(false);
    }
  };

  const loadAllData = async (jwtToken: string) => {
    const headers = { Authorization: `Bearer ${jwtToken}` };
    try {
      // 1. Fetch DB Health
      const dbHealthRes = await fetch("/api/db-health");
      const dbHealth = await dbHealthRes.json();
      setDbStatus(dbHealth);

      // 2. Fetch Movies
      const moviesRes = await fetch("/api/movies", { headers });
      const moviesData = await moviesRes.json();
      setMovies(moviesData);

      // 3. Fetch Webseries
      const webseriesRes = await fetch("/api/webseries", { headers });
      const webseriesData = await webseriesRes.json();
      setWebseries(webseriesData);

      // 4. Fetch Episodes
      const episodesRes = await fetch("/api/episodes", { headers });
      const episodesData = await episodesRes.json();
      setEpisodes(episodesData);

      // 5. Fetch Users
      const usersRes = await fetch("/api/users", { headers });
      const usersData = await usersRes.json();
      setUsers(usersData);

    } catch (err) {
      console.error("Error pulling full-stack server state:", err);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsAuthenticating(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();

      if (!res.ok) {
        setLoginError(data.error || "An unauthorized access error occurred.");
        setIsAuthenticating(false);
        return;
      }

      // Login success
      localStorage.setItem("admin_token", data.token);
      setToken(data.token);
      setAdminUser(data.admin);
      await loadAllData(data.token);
    } catch {
      setLoginError("Failed to communicate with MasalaFlix central admin backend node. Try running server or check logs.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
    setAdminUser(null);
    setMovies([]);
    setWebseries([]);
    setEpisodes([]);
    setUsers([]);
  };

  // API Action Mutator Helpers

  // Movies mutated actions
  const handleAddMovie = async (movieData: Omit<Movie, "_id">) => {
    try {
      const res = await fetch("/api/movies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(movieData)
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to add movie.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditMovie = async (id: string, movieData: Partial<Movie>) => {
    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(movieData)
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update movie.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMovie = async (id: string) => {
    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete movie.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Webseries mutated actions
  const handleAddWebseries = async (seriesData: Omit<Webseries, "_id">) => {
    try {
      const res = await fetch("/api/webseries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(seriesData)
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to add webseries.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWebseries = async (id: string) => {
    try {
      const res = await fetch(`/api/webseries/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete webseries.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Episodes Actions
  const handleAddEpisode = async (episodeData: Omit<Episode, "_id">) => {
    try {
      const res = await fetch("/api/episodes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(episodeData)
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save episode stream.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEpisode = async (id: string) => {
    try {
      const res = await fetch(`/api/episodes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await loadAllData(token!);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete episode.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Render Section Logic
  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardOverview
            stats={{
              moviesCount: movies.length,
              seriesCount: webseries.length,
              episodesCount: episodes.length,
              usersCount: users.length,
            }}
            dbStatus={dbStatus}
            movies={movies}
            webseries={webseries}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case "movies":
        return (
          <MoviesManager
            movies={movies}
            onAddMovie={handleAddMovie}
            onEditMovie={handleEditMovie}
            onDeleteMovie={handleDeleteMovie}
          />
        );
      case "webseries":
        return (
          <WebseriesManager
            webseries={webseries}
            episodes={episodes}
            onAddWebseries={handleAddWebseries}
            onDeleteWebseries={handleDeleteWebseries}
            onAddEpisode={handleAddEpisode}
            onDeleteEpisode={handleDeleteEpisode}
          />
        );
      case "users":
        return <UsersViewer users={users} />;
      default:
        return <div>Unsupported View</div>;
    }
  };

  // Render Login state screen
  if (!token || !adminUser) {
    return (
      <main className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
        {/* Glow accent */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#FF5722]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full max-w-md bg-[#181818] border border-[#2b2b2b] rounded-2xl p-8 shadow-2xl flex flex-col justify-between">
          <div className="text-center space-y-2 mb-6">
            <div className="mx-auto bg-[#FF5722] p-3 rounded-2xl text-white inline-flex shadow-[0_0_20px_rgba(255,87,34,0.3)]">
              <Flame className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">
                Masala<span className="text-[#FF5722]">Flix</span> Admin
              </h1>
              <p className="text-xs text-gray-400 font-mono tracking-wider uppercase font-semibold mt-1">
                Central Operations Console
              </p>
            </div>
          </div>

          {/* Form container */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-red-950/20 border border-red-900/30 text-red-400 text-xs rounded-lg flex items-start gap-2 leading-relaxed">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-400" />
                <span>{loginError}</span>
              </div>
            )}

            {/* Email input */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Administrator Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-[#111] border border-[#2e2e2e] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#FF5722] transition duration-200"
                  placeholder="admin@masalaflix.com"
                />
              </div>
            </div>

            {/* Password input */}
            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Access Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-[#111] border border-[#2e2e2e] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#FF5722] transition duration-200"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full bg-[#FF5722] hover:bg-[#E64A19] disabled:bg-[#FF5722]/60 text-white font-extrabold py-2.5 rounded-lg text-sm shadow-xl shadow-[#FF5722]/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isAuthenticating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authorizing Console access...
                </>
              ) : (
                "Authorize Access"
              )}
            </button>
          </form>

          {/* Prompt Guidelines helpers info block */}
          <div className="mt-8 pt-6 border-t border-[#232323] text-[11px] text-gray-500 space-y-2">
            <div className="flex gap-2 items-start">
              <HelpCircle className="w-4 h-4 text-gray-600 flex-shrink-0" />
              <div>
                <span className="font-bold text-gray-400 block mb-0.5">Preseeded Demo Credentials</span>
                Use the preloaded administrator credentials:
                <div className="bg-[#111] border border-[#222] p-1.5 rounded mt-1 font-mono text-[10px] text-gray-400 select-all leading-normal">
                  Email: <span className="text-[#FF5722]">admin@masalaflix.com</span>
                  <br />
                  Password: <span className="text-[#FF5722]">admin123</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Loaded Console Interface
  return (
    <div className="min-h-screen bg-[#121212] text-gray-200 flex overflow-hidden">
      {/* Dynamic Overlay loader when fetching */}
      {isLoadingData && (
        <div className="absolute inset-0 z-50 bg-[#121212]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#FF5722] animate-spin" />
          <p className="text-xs text-gray-400 tracking-wider uppercase font-semibold">Pulling Console Ledger...</p>
        </div>
      )}

      {/* Sidebar Navigation Panel */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        adminName={adminUser.name}
        adminEmail={adminUser.email}
        dbStatus={dbStatus}
        onLogout={handleLogout}
      />

      {/* Main Panel Frame */}
      <main className="flex-1 overflow-y-auto h-screen p-8 relative">
        <div className="max-w-7xl mx-auto space-y-6 pb-20">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
