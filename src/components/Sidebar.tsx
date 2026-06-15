import React from "react";
import { 
  Film, 
  Tv, 
  Users, 
  LayoutDashboard, 
  LogOut, 
  Database,
  Flame
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  adminName: string;
  adminEmail: string;
  dbStatus: { status: string; message: string };
  onLogout: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  adminName,
  adminEmail,
  dbStatus,
  onLogout
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "movies", label: "Manage Movies", icon: Film },
    { id: "webseries", label: "Manage Webseries", icon: Tv },
    { id: "users", label: "Platform Users", icon: Users },
  ];

  return (
    <div className="w-64 bg-[#181818] border-r border-[#2a2a2a] flex flex-col justify-between h-screen text-gray-200">
      {/* Brand Header */}
      <div>
        <div className="p-6 flex items-center gap-3 border-b border-[#2a2a2a]">
          <div className="bg-[#FF5722] p-2 rounded-lg text-white shadow-[0_0_15px_rgba(255,87,34,0.4)]">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-white">
              Masala<span className="text-[#FF5722]">Flix</span>
            </span>
            <div className="text-[10px] text-gray-400 font-mono tracking-wider uppercase font-semibold">
              Admin Console
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-[#FF5722]/10 text-[#FF5722] border-l-4 border-[#FF5722] pl-3"
                    : "text-gray-400 hover:bg-[#222] hover:text-gray-100"
                }`}
                style={{ contentVisibility: "auto" }}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-[#FF5722]" : "text-gray-400"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Admin Profile & DB Connection Health */}
      <div className="p-4 border-t border-[#2a2a2a] bg-[#141414]/50">
        {/* DB Connection Health indicator */}
        <div className="mb-4 p-3 rounded-lg bg-[#222]/80 border border-[#2a2a2a] text-xs">
          <div className="flex items-center gap-2 mb-1">
            <Database className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-300">Database Engine</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${
              dbStatus.status === "mongo-atlas" ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-amber-500 shadow-[0_0_8px_#f59e0b]"
            }`} />
            <span className="font-mono text-[11px] font-semibold text-gray-200">
              {dbStatus.status === "mongo-atlas" ? "MongoDB Atlas" : "Local MemDB"}
            </span>
          </div>
          <p className="text-[10px] text-gray-500 mt-1 leading-snug line-clamp-2">
            {dbStatus.message}
          </p>
        </div>

        {/* Profile Info */}
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#1f1f1f] border border-[#2b2b2b]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-200 truncate">{adminName}</p>
            <p className="text-[10px] text-gray-500 truncate">{adminEmail}</p>
          </div>
          <button
            onClick={onLogout}
            title="Log Out"
            className="p-1.5 hover:bg-[#FF5722]/15 hover:text-[#FF5722] rounded text-gray-400 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
