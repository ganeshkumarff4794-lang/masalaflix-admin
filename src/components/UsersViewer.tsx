import React, { useState } from "react";
import { Users, Search, ShieldCheck, UserCheck, Calendar, Filter } from "lucide-react";
import { User } from "../types";

interface UsersViewerProps {
  users: User[];
}

export default function UsersViewer({ users }: UsersViewerProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u._id.toLowerCase().includes(search.toLowerCase());
    
    const matchesRole = roleFilter === "all" || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const adminsCount = users.filter((u) => u.role === "admin").length;
  const standardUsersCount = users.filter((u) => u.role === "user").length;

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white uppercase tracking-wider">
            Registered Viewers
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Displaying {filteredUsers.length} of {users.length} registered stream profiles
          </p>
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#181818] border border-[#2a2a2a] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500">
              Total Viewers
            </p>
            <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FF5722]/10 text-[#FF5722]">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#181818] border border-[#2a2a2a] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500">
              Administrators
            </p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{adminsCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#181818] border border-[#2a2a2a] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500">
              Standard Accounts
            </p>
            <p className="text-2xl font-bold text-blue-400 mt-1">{standardUsersCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search and Filters block */}
      <div className="flex flex-col sm:flex-row gap-3 bg-[#181818] p-4 rounded-xl border border-[#2a2a2a]">
        <div className="flex-1 flex bg-[#121212] border border-[#222] px-3 py-2 rounded-lg focus-within:ring-1 focus-within:ring-[#FF5722] transition">
          <label htmlFor="user-search" className="sr-only">Search Viewers</label>
          <Search className="w-4 h-4 text-gray-500 mr-2 self-center" />
          <input
            id="user-search"
            type="text"
            placeholder="Search users by name, email database identification match ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-gray-200 text-xs focus:outline-none placeholder-gray-500"
          />
        </div>

        <div className="flex gap-2 min-w-[150px]">
          <div className="bg-[#121212] border border-[#222] rounded-lg px-2 flex items-center flex-1">
            <Filter className="w-3.5 h-3.5 text-gray-500 mr-2" />
            <select
              aria-label="Filter by Role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full bg-transparent text-gray-200 text-xs py-2 focus:outline-none cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins only</option>
              <option value="user">Users only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users grid table */}
      <div className="bg-[#181818] border border-[#2a2a2a] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#1b1b1b] border-b border-[#2a2a2a] text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="py-4 px-6">Database ID</th>
                <th className="py-4 px-6">Name</th>
                <th className="py-4 px-6">Email Address</th>
                <th className="py-4 px-6 text-center">System Role</th>
                <th className="py-4 px-6">Registered On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222] text-gray-300 text-xs">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    No registered user accounts fit the current criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-[#1f1f1f] transition">
                    <td className="py-4 px-6 font-mono text-[11px] text-gray-500">
                      {user._id}
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-200">
                      {user.name}
                    </td>
                    <td className="py-4 px-6 font-mono text-gray-400">
                      {user.email}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-extrabold uppercase ${
                        user.role === "admin" 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                          : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-400 flex items-center gap-1.5 pt-4.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-600" />
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }) : "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
