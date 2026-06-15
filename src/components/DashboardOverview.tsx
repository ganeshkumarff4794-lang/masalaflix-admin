import React from "react";
import { 
  Film, 
  Tv, 
  Users, 
  Database, 
  ArrowRight, 
  PlusCircle, 
  ShieldAlert,
  Sparkles
} from "lucide-react";
import { Movie, Webseries } from "../types";

interface DashboardOverviewProps {
  stats: {
    moviesCount: number;
    seriesCount: number;
    episodesCount: number;
    usersCount: number;
  };
  dbStatus: { status: string; message: string };
  movies: Movie[];
  webseries: Webseries[];
  onNavigate: (tab: string) => void;
}

export default function DashboardOverview({
  stats,
  dbStatus,
  movies,
  webseries,
  onNavigate
}: DashboardOverviewProps) {
  
  // Custom cards for bento grid
  const primaryStats = [
    {
      title: "Total Movies",
      value: stats.moviesCount,
      icon: Film,
      color: "from-[#FF5722] to-[#FF8A65]",
      tab: "movies",
    },
    {
      title: "Webseries",
      value: stats.seriesCount,
      icon: Tv,
      color: "from-purple-600 to-indigo-500",
      tab: "webseries",
    },
    {
      title: "Total Episodes",
      value: stats.episodesCount,
      icon: Sparkles,
      color: "from-blue-600 to-cyan-500",
      tab: "webseries",
    },
    {
      title: "Registered Users",
      value: stats.usersCount,
      icon: Users,
      color: "from-emerald-600 to-[#10b981]",
      tab: "users",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#181818] to-[#222] p-8 rounded-2xl border border-[#2e2e2e] shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF5722]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Masala<span className="text-[#FF5722]">Flix</span> Control Tower
            </h1>
            <p className="text-gray-400 text-sm mt-1 max-w-xl">
              Welcome to the central administrative dashboard. Here you can control movie releases, establish TV show webseries properties, upload episodes, and oversee registered streaming viewers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate("movies")}
              className="flex items-center gap-2 bg-[#FF5722] hover:bg-[#E64A19] text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-lg shadow-[#FF5722]/20 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Add Movie
            </button>
            <button
              onClick={() => onNavigate("webseries")}
              className="flex items-center gap-2 bg-[#2a2a2a] hover:bg-[#333] text-gray-200 px-4 py-2.5 rounded-lg text-xs font-semibold border border-[#3e3e3e] transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-purple-400" />
              Webseries Wizard
            </button>
          </div>
        </div>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {primaryStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              onClick={() => onNavigate(stat.tab)}
              className="group cursor-pointer bg-[#181818] hover:bg-[#1f1f1f] border border-[#282828] p-5 rounded-xl transition-all duration-300 relative overflow-hidden"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">{stat.title}</p>
                  <p className="text-3xl font-extrabold text-white mt-1.5 transition-colors group-hover:text-[#FF5722]">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} text-white shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#252525] flex items-center justify-between text-[11px] text-[#FF5722]">
                <span className="font-semibold uppercase tracking-wider">Navigate to manager</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Movies */}
        <div className="lg:col-span-2 bg-[#181818] border border-[#2a2a2a] rounded-xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
              Recently Uploaded Movies
            </h3>
            <button
              onClick={() => onNavigate("movies")}
              className="text-[#FF5722] hover:underline text-xs flex items-center gap-1 font-semibold"
            >
              Manage all <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3.5">
            {movies.length === 0 ? (
              <p className="text-gray-500 text-xs py-4 text-center">No movies registered yet.</p>
            ) : (
              movies.slice(0, 3).map((movie) => (
                <div
                  key={movie._id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-[#111] hover:bg-[#151515] border border-[#222] transition"
                >
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-12 h-16 object-cover rounded bg-[#2c2c2c] flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-gray-100 truncate">{movie.title}</h4>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{movie.genre} • {movie.year}</p>
                    <p className="text-[11px] text-gray-400 mt-1 line-clamp-1 italic">
                      Cast: {movie.cast}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-bold bg-[#FF5722]/10 text-[#FF5722]">
                      ⭐ {movie.rating?.toFixed(1) || "7.0"}
                    </span>
                    <p className="text-[10px] text-gray-500 mt-1 font-mono">{movie.duration}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Database connectivity information panel */}
        <div className="bg-[#181818] border border-[#2a2a2a] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#FF5722]" />
              Database Ecosystem
            </h3>

            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[#131313] border border-[#232323]">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-3 h-3 rounded-full ${
                    dbStatus.status === "mongo-atlas" ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                  }`} />
                  <h4 className="text-xs font-extrabold text-white uppercase">
                    {dbStatus.status === "mongo-atlas" ? "Live Atlas Connected" : "Local Mock Datastore"}
                  </h4>
                </div>
                <p className="text-xs text-gray-400 leading-normal">
                  {dbStatus.message}
                </p>
              </div>

              {dbStatus.status === "mock-local" && (
                <div className="p-3.5 rounded-lg bg-orange-950/20 border border-orange-900/30 text-xs text-orange-200">
                  <div className="flex gap-2 items-start">
                    <ShieldAlert className="w-4 h-4 text-[#FF5722] flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-white mb-0.5">Want Mongo Atlas Persistence?</span>
                      Define your <code className="bg-[#111] px-1 py-0.5 rounded text-[10px] font-mono select-all">MONGODB_URI</code> env variable. The applet will establish an automated handshake to sync collections automatically!
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-[#232323] pt-4 mt-6">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Syncing Status</span>
              <span className="font-mono text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded text-[10px]">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
