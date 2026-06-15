import React, { useState } from "react";
import { 
  Tv, 
  Plus, 
  Trash2, 
  Star, 
  FolderPlus, 
  FileVideo, 
  Clapperboard, 
  Info, 
  PlayCircle, 
  X,
  Sparkles,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { Webseries, Episode } from "../types";

interface WebseriesManagerProps {
  webseries: Webseries[];
  episodes: Episode[];
  onAddWebseries: (seriesData: Omit<Webseries, "_id">) => Promise<void>;
  onDeleteWebseries: (id: string) => Promise<void>;
  onAddEpisode: (episodeData: Omit<Episode, "_id">) => Promise<void>;
  onDeleteEpisode: (id: string) => Promise<void>;
}

export default function WebseriesManager({
  webseries,
  episodes,
  onAddWebseries,
  onDeleteWebseries,
  onAddEpisode,
  onDeleteEpisode
}: WebseriesManagerProps) {
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>(
    webseries.length > 0 ? webseries[0]._id : ""
  );
  
  // Local state for modals & pickers
  const [isSeriesModalOpen, setIsSeriesModalOpen] = useState(false);
  const [isEpisodeModalOpen, setIsEpisodeModalOpen] = useState(false);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  // New Series Form
  const [seriesForm, setSeriesForm] = useState({
    title: "",
    description: "",
    posterUrl: "",
    genre: "Crime / Drama",
    year: new Date().getFullYear(),
    cast: "",
    rating: 8.0,
  });

  // New Episode Form
  const [episodeForm, setEpisodeForm] = useState({
    title: "",
    videoUrl: "",
    thumbnailUrl: "",
    seasonNumber: 1,
    episodeNumber: 1,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const activeSeries = webseries.find((ws) => ws._id === selectedSeriesId) || webseries[0];

  // Derive unique seasons for the active Webseries
  const activeEpisodes = episodes.filter((ep) => ep.webseriesId === (activeSeries?._id || ""));
  const seasonsList = Array.from(
    new Set(activeEpisodes.map((ep) => ep.seasonNumber))
  ).sort((a, b) => a - b);

  // If there are no seasons yet, default to showing Season 1 track
  const availableSeasons = seasonsList.length > 0 ? seasonsList : [1];

  const handleCreateWebseries = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seriesForm.title.trim() || !seriesForm.description.trim() || !seriesForm.posterUrl.trim() || !seriesForm.cast.trim()) {
      alert("Please fill in all required fields for the Webseries.");
      return;
    }

    setLoading(true);
    try {
      await onAddWebseries({
        ...seriesForm,
        year: Number(seriesForm.year),
        rating: Number(seriesForm.rating)
      });
      setIsSeriesModalOpen(false);
      // Reset
      setSeriesForm({
        title: "",
        description: "",
        posterUrl: "",
        genre: "Crime / Drama",
        year: new Date().getFullYear(),
        cast: "",
        rating: 8.0,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!episodeForm.title.trim() || !episodeForm.videoUrl.trim() || !episodeForm.thumbnailUrl.trim()) {
      alert("Please specify a Title, Stream Video URL and Episode Thumbnail URL.");
      return;
    }

    if (!activeSeries) {
      alert("No active series selected.");
      return;
    }

    setLoading(true);
    try {
      await onAddEpisode({
        webseriesId: activeSeries._id,
        seasonNumber: Number(episodeForm.seasonNumber),
        episodeNumber: Number(episodeForm.episodeNumber),
        title: episodeForm.title,
        videoUrl: episodeForm.videoUrl,
        thumbnailUrl: episodeForm.thumbnailUrl,
      });
      setIsEpisodeModalOpen(false);
      // reset but preserve season number & auto increment episode number
      setEpisodeForm({
        title: "",
        videoUrl: "",
        thumbnailUrl: "",
        seasonNumber: episodeForm.seasonNumber,
        episodeNumber: Number(episodeForm.episodeNumber) + 1,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSeries = async (id: string, title: string) => {
    if (window.confirm(`WARNING: Deleting series "${title}" will permanently remove all seasons and episodes associated blockbusters. Are you sure?`)) {
      try {
        await onDeleteWebseries(id);
        setSelectedSeriesId("");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteEp = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete episode "${name}"?`)) {
      try {
        await onDeleteEpisode(id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const openAddEpisodeModal = (seasonNum: number) => {
    // Guess next episode number
    const maxEpNum = activeEpisodes
      .filter((ep) => ep.seasonNumber === seasonNum)
      .reduce((max, ep) => (ep.episodeNumber > max ? ep.episodeNumber : max), 0);

    setEpisodeForm({
      title: "",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
      thumbnailUrl: activeSeries ? activeSeries.posterUrl : "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=400",
      seasonNumber: seasonNum,
      episodeNumber: maxEpNum + 1,
    });
    setIsEpisodeModalOpen(true);
  };

  const handleAddSeasonDirect = () => {
    const nextSeason = availableSeasons[availableSeasons.length - 1] + 1;
    openAddEpisodeModal(nextSeason);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white uppercase tracking-wider">
            Webseries Ecosystem
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Produce serialised seasons & edit episode playlists for streaming shows.
          </p>
        </div>
        <button
          onClick={() => setIsSeriesModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-[#FF5722] hover:bg-[#E64A19] text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-[#FF5722]/15 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Webseries Property
        </button>
      </div>

      {webseries.length === 0 ? (
        <div className="bg-[#181818] border border-dashed border-[#2a2a2a] p-12 rounded-xl text-center">
          <Tv className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h4 className="text-gray-300 font-bold mb-1">No Webseries Configured</h4>
          <p className="text-gray-500 text-xs max-w-sm mx-auto mb-4">
            Get started by launching a franchise property. After creating, you can establish seasons & list episode streams!
          </p>
          <button
            onClick={() => setIsSeriesModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#FF5722] text-white font-semibold text-xs px-4 py-2 rounded-lg cursor-pointer"
          >
            Create Webseries Property
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* List panel (left column) */}
          <div className="lg:col-span-4 bg-[#181818] border border-[#2a2a2a] rounded-xl overflow-hidden">
            <div className="p-4 bg-[#1a1a1a] border-b border-[#282828]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Franchise Properties ({webseries.length})
              </h3>
            </div>
            <div className="divide-y divide-[#222] max-h-[70vh] overflow-y-auto">
              {webseries.map((series) => {
                const isActive = (activeSeries?._id === series._id);
                const showEps = episodes.filter((ep) => ep.webseriesId === series._id);
                const uniqueSeasons = new Set(showEps.map((ep) => ep.seasonNumber)).size;

                return (
                  <button
                    key={series._id}
                    onClick={() => setSelectedSeriesId(series._id)}
                    className={`w-full text-left p-4 flex gap-4 transition-all duration-200 ${
                      isActive ? "bg-gradient-to-r from-[#FF5722]/15 to-transparent border-l-4 border-[#FF5722]" : "hover:bg-[#111]"
                    }`}
                  >
                    <img
                      src={series.posterUrl}
                      alt={series.title}
                      className="w-10 h-14 object-cover rounded bg-[#2b2b2b]"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=400";
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className={`text-sm font-bold truncate transition-colors ${isActive ? "text-white" : "text-gray-300"}`}>
                        {series.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] bg-[#222] text-[#FF5722] px-1.5 py-0.5 rounded font-bold font-mono">
                          {series.genre}
                        </span>
                        <span className="text-[10px] text-gray-500">{series.year}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1 truncate">
                        {showEps.length} Episodes • {uniqueSeasons} Seasons
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-600 self-center" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details & Episode manager (right columns) */}
          <div className="lg:col-span-8 space-y-6">
            {activeSeries ? (
              <>
                {/* Active series meta header */}
                <div className="bg-[#181818] border border-[#2a2a2a] rounded-xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF5722]/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="relative z-10 flex flex-col md:flex-row gap-6">
                    <img
                      src={activeSeries.posterUrl}
                      alt={activeSeries.title}
                      className="w-28 h-40 object-cover rounded-lg bg-[#2a2a2a] shadow-xl border border-[#3a3a3a] flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="text-2xl font-black text-white">{activeSeries.title}</h3>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-gray-400">
                            <span className="bg-[#FF5722]/15 text-[#FF5722] px-2 py-0.5 rounded font-bold">{activeSeries.genre}</span>
                            <span>•</span>
                            <span>{activeSeries.year} Release</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 text-[#FF5722]">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {activeSeries.rating?.toFixed(1) || "8.0"}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteSeries(activeSeries._id, activeSeries.title)}
                          className="flex items-center gap-1 text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/40 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-900/10 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Decommission Show
                        </button>
                      </div>

                      <p className="text-xs text-gray-400 mt-3 leading-relaxed line-clamp-3">
                        {activeSeries.description}
                      </p>

                      <p className="text-[11px] text-gray-500 mt-3 pt-3 border-t border-[#232323]">
                        <span className="font-bold text-gray-400">Cast Members:</span> {activeSeries.cast}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Seasons list & episodes list */}
                <div className="bg-[#181818] border border-[#2a2a2a] rounded-xl p-6">
                  <div className="flex items-center justify-between border-b border-[#2a2a2a] pb-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Clapperboard className="w-5 h-5 text-[#FF5722]" />
                      <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">
                        Season Channels & Episodes
                      </h4>
                    </div>

                    <button
                      onClick={handleAddSeasonDirect}
                      className="flex items-center gap-1 text-[#FF5722] hover:text-white bg-[#FF5722]/15 hover:bg-[#FF5722] px-3.5 py-1.5 rounded-lg text-xs font-bold transition border border-[#FF5722]/20 cursor-pointer"
                    >
                      <FolderPlus className="w-4 h-4" />
                      Add Season
                    </button>
                  </div>

                  {/* Dynamic Seasons mapping */}
                  <div className="space-y-6">
                    {availableSeasons.map((seasonNum) => {
                      const seasonEps = activeEpisodes
                        .filter((ep) => ep.seasonNumber === seasonNum)
                        .sort((a, b) => a.episodeNumber - b.episodeNumber);

                      return (
                        <div
                          key={seasonNum}
                          className="border border-[#262626] rounded-xl bg-[#131313] p-5 space-y-4"
                        >
                          {/* Season sub-header */}
                          <div className="flex items-center justify-between border-b border-[#222] pb-3">
                            <div className="flex items-center gap-2">
                              <span className="bg-[#FF5722] text-white p-1 rounded font-mono text-xs font-black">
                                S{seasonNum}
                              </span>
                              <h5 className="font-extrabold text-white text-sm">
                                Season {seasonNum} Track
                              </h5>
                              <span className="text-[10px] text-gray-500 font-semibold font-mono">
                                ({seasonEps.length} Episode streams)
                              </span>
                            </div>

                            <button
                              onClick={() => openAddEpisodeModal(seasonNum)}
                              className="text-xs font-bold text-[#FF5722] hover:text-orange-400 flex items-center gap-1 px-2.5 py-1 rounded hover:bg-orange-950/20 transition cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add Episode {seasonEps.length + 1}
                            </button>
                          </div>

                          {/* Episode Grid table */}
                          {seasonEps.length === 0 ? (
                            <div className="p-8 text-center text-xs text-gray-500 bg-[#121212] rounded border border-dashed border-[#222]">
                              <Info className="w-5 h-5 text-gray-600 mx-auto mb-1" />
                              No episodes have been produced/registered for Season {seasonNum} yet.
                              <button
                                onClick={() => openAddEpisodeModal(seasonNum)}
                                className="block mx-auto mt-2 text-[#FF5722] underline hover:text-white font-semibold cursor-pointer"
                              >
                                Create Episode 1 right now
                              </button>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {seasonEps.map((episode) => (
                                <div
                                  key={episode._id}
                                  className="flex bg-[#181818] rounded-lg border border-[#242424] overflow-hidden group hover:border-[#2e2e2e] transition"
                                >
                                  {/* Episode Thumbnail */}
                                  <div className="w-24 relative aspect-video overflow-hidden bg-black flex-shrink-0 self-center">
                                    <img
                                      src={episode.thumbnailUrl}
                                      alt={episode.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition duration-350"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                                      <a
                                        href={episode.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1 rounded-full bg-[#FF5722] text-white"
                                        title="Preview stream"
                                      >
                                        <PlayCircle className="w-5 h-5" />
                                      </a>
                                    </div>
                                    <span className="absolute bottom-1 right-1 bg-black text-[9px] px-1 font-mono rounded text-orange-400">
                                      E{episode.episodeNumber}
                                    </span>
                                  </div>

                                  {/* Episode Meta details */}
                                  <div className="p-3 min-w-0 flex-1 flex flex-col justify-between">
                                    <div>
                                      <div className="flex items-start justify-between gap-1">
                                        <h6 className="font-bold text-xs text-white truncate pr-1">
                                          Ep {episode.episodeNumber}: {episode.title}
                                        </h6>
                                        <button
                                          onClick={() => handleDeleteEp(episode._id, episode.title)}
                                          className="text-gray-600 hover:text-red-400 p-0.5 rounded transition self-start cursor-pointer"
                                          title="Delete Episode"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                      
                                      <div className="flex items-center gap-1 text-[9px] text-gray-500 font-mono mt-1 break-all truncate">
                                        <FileVideo className="w-2.5 h-2.5 text-gray-500 flex-shrink-0" />
                                        <span className="truncate pr-1">{episode.videoUrl}</span>
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-between text-[9px] text-gray-500 mt-2 border-t border-[#121212] pt-1">
                                      <span>ID: {episode._id.substring(0, 8)}...</span>
                                      <a 
                                        href={episode.videoUrl} 
                                        target="_blank" 
                                        rel="noreferrer" 
                                        className="text-[#FF5722] flex items-center gap-0.5 hover:underline"
                                      >
                                        Stream Link <ExternalLink className="w-2 h-2" />
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[#181818] border border-[#2a2a2a] p-12 rounded-xl text-center">
                <Tv className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <h4 className="text-gray-300 font-bold mb-1">Select a series property</h4>
                <p className="text-gray-400 text-xs">
                  Provide episode registers or production schedules.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SERIES CREATION MODAL */}
      {isSeriesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#181818] border border-[#2d2d2d] rounded-xl w-full max-w-xl shadow-2xl overflow-hidden">
            <div className="bg-[#1a1a1a] p-5 border-b border-[#2d2d2d] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Tv className="w-5 h-5 text-[#FF5722]" />
                <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                  Create Webseries Property
                </h3>
              </div>
              <button
                onClick={() => setIsSeriesModalOpen(false)}
                className="text-gray-500 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWebseries} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Title */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="series-title" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Series Name *
                  </label>
                  <input
                    id="series-title"
                    type="text"
                    required
                    value={seriesForm.title}
                    onChange={(e) => setSeriesForm({ ...seriesForm, title: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Sacred Games"
                  />
                </div>

                {/* Genre */}
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label htmlFor="series-genre" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Genre / Theme *
                  </label>
                  <input
                    id="series-genre"
                    type="text"
                    required
                    value={seriesForm.genre}
                    onChange={(e) => setSeriesForm({ ...seriesForm, genre: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Crime / Thriller"
                  />
                </div>

                {/* Poster URL */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="series-poster" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Poster Image URL *
                  </label>
                  <input
                    id="series-poster"
                    type="url"
                    required
                    value={seriesForm.posterUrl}
                    onChange={(e) => setSeriesForm({ ...seriesForm, posterUrl: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] font-mono"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="series-desc" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Series Storyline / Synopsis *
                  </label>
                  <textarea
                    id="series-desc"
                    required
                    rows={3}
                    value={seriesForm.description}
                    onChange={(e) => setSeriesForm({ ...seriesForm, description: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] resize-none"
                    placeholder="Provide overview of the plot hooks..."
                  />
                </div>

                {/* Release Year */}
                <div className="space-y-1.5">
                  <label htmlFor="series-year" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Year Released
                  </label>
                  <input
                    id="series-year"
                    type="number"
                    value={seriesForm.year}
                    onChange={(e) => setSeriesForm({ ...seriesForm, year: parseInt(e.target.value) || 2026 })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                  />
                </div>

                {/* Rating */}
                <div className="space-y-1.5">
                  <label htmlFor="series-rating" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Rating (0-10)
                  </label>
                  <input
                    id="series-rating"
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={seriesForm.rating}
                    onChange={(e) => setSeriesForm({ ...seriesForm, rating: parseFloat(e.target.value) || 8.0 })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                  />
                </div>

                {/* Star Cast */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="series-cast" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Star Cast *
                  </label>
                  <input
                    id="series-cast"
                    type="text"
                    required
                    value={seriesForm.cast}
                    onChange={(e) => setSeriesForm({ ...seriesForm, cast: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Saif Ali Khan, Nawazuddin Siddiqui"
                  />
                </div>
              </div>

              {/* Form trigger buttons */}
              <div className="pt-4 border-t border-[#2d2d2d] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSeriesModalOpen(false)}
                  className="bg-[#252525] hover:bg-[#333] text-gray-400 hover:text-white px-4 py-2 rounded text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#FF5722] hover:bg-[#E64A19] text-white px-5 py-2 rounded text-xs font-bold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Creating..." : "Launch Series"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EPISODE ADDITION MODAL */}
      {isEpisodeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#181818] border border-[#2d2d2d] rounded-xl w-full max-w-xl shadow-2xl overflow-hidden">
            <div className="bg-[#1a1a1a] p-5 border-b border-[#2d2d2d] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileVideo className="w-5 h-5 text-[#FF5722]" />
                <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                  Add Season {episodeForm.seasonNumber} • Episode {episodeForm.episodeNumber}
                </h3>
              </div>
              <button
                onClick={() => setIsEpisodeModalOpen(false)}
                className="text-gray-500 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEpisode} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Season and Episode specs numbers */}
                <div className="space-y-1.5">
                  <label htmlFor="ep-season" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Season Number *
                  </label>
                  <input
                    id="ep-season"
                    type="number"
                    required
                    min="1"
                    value={episodeForm.seasonNumber}
                    onChange={(e) => setEpisodeForm({ ...episodeForm, seasonNumber: parseInt(e.target.value) || 1 })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ep-number" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Episode Number *
                  </label>
                  <input
                    id="ep-number"
                    type="number"
                    required
                    min="1"
                    value={episodeForm.episodeNumber}
                    onChange={(e) => setEpisodeForm({ ...episodeForm, episodeNumber: parseInt(e.target.value) || 1 })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                  />
                </div>

                {/* Title */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="ep-title" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Episode Title *
                  </label>
                  <input
                    id="ep-title"
                    type="text"
                    required
                    value={episodeForm.title}
                    onChange={(e) => setEpisodeForm({ ...episodeForm, title: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Aswatthama, Guddu Bablu"
                  />
                </div>

                {/* Video URL */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="ep-video" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Video Stream URL *
                  </label>
                  <input
                    id="ep-video"
                    type="text"
                    required
                    value={episodeForm.videoUrl}
                    onChange={(e) => setEpisodeForm({ ...episodeForm, videoUrl: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] font-mono"
                    placeholder="e.g. https://commondatastorage.googleapis.com/...mp4"
                  />
                </div>

                {/* Thumbnail URL */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="ep-thumb" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Episode Thumbnail Image URL *
                  </label>
                  <input
                    id="ep-thumb"
                    type="text"
                    required
                    value={episodeForm.thumbnailUrl}
                    onChange={(e) => setEpisodeForm({ ...episodeForm, thumbnailUrl: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] font-mono"
                    placeholder="e.g. https://images.unsplash.com/... or series poster"
                  />
                </div>
              </div>

              {/* Form buttons */}
              <div className="pt-4 border-t border-[#2d2d2d] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEpisodeModalOpen(false)}
                  className="bg-[#252525] hover:bg-[#333] text-gray-400 hover:text-white px-4 py-2 rounded text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#FF5722] hover:bg-[#E64A19] text-white px-5 py-2 rounded text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Adding stream..." : "Save Episode"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
