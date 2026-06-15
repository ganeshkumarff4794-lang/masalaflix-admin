import React, { useState } from "react";
import { 
  Film, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  X, 
  Sparkles, 
  Video, 
  Clapperboard, 
  Star, 
  Clock, 
  Eye 
} from "lucide-react";
import { Movie } from "../types";

interface MoviesManagerProps {
  movies: Movie[];
  onAddMovie: (movieData: Omit<Movie, "_id">) => Promise<void>;
  onEditMovie: (id: string, movieData: Partial<Movie>) => Promise<void>;
  onDeleteMovie: (id: string) => Promise<void>;
}

export default function MoviesManager({
  movies,
  onAddMovie,
  onEditMovie,
  onDeleteMovie
}: MoviesManagerProps) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    posterUrl: "",
    videoUrl: "",
    genre: "",
    year: new Date().getFullYear(),
    cast: "",
    duration: "",
    rating: 7.5,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Filter movies based on search query
  const filteredMovies = movies.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.genre.toLowerCase().includes(search.toLowerCase()) ||
      m.cast.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingMovie(null);
    setFormData({
      title: "",
      description: "",
      posterUrl: "",
      videoUrl: "",
      genre: "Action / Thriller",
      year: new Date().getFullYear(),
      cast: "",
      duration: "130 mins",
      rating: 7.5,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (movie: Movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title,
      description: movie.description,
      posterUrl: movie.posterUrl,
      videoUrl: movie.videoUrl,
      genre: movie.genre,
      year: movie.year,
      cast: movie.cast,
      duration: movie.duration,
      rating: movie.rating,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    if (!formData.description.trim()) errors.description = "Description is required";
    if (!formData.posterUrl.trim()) errors.posterUrl = "Poster URL is required";
    if (!formData.videoUrl.trim()) errors.videoUrl = "Video URL is required";
    if (!formData.genre.trim()) errors.genre = "Genre is required";
    if (!formData.cast.trim()) errors.cast = "Cast list is required";
    if (!formData.duration.trim()) errors.duration = "Duration is required (e.g., 120 mins)";
    if (isNaN(formData.year) || formData.year < 1880 || formData.year > 2030) {
      errors.year = "Invalid release year";
    }
    if (isNaN(formData.rating) || formData.rating < 0 || formData.rating > 10) {
      errors.rating = "Rating must be between 0 and 10";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (editingMovie) {
        await onEditMovie(editingMovie._id, formData);
      } else {
        await onAddMovie(formData);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you absolutely sure you want to delete "${title}"?`)) {
      try {
        await onDeleteMovie(id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white uppercase tracking-wider">
            Movie Library
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Displaying {filteredMovies.length} of {movies.length} uploaded film titles
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#FF5722] hover:bg-[#E64A19] text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-[#FF5722]/15 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Movie
        </button>
      </div>

      {/* Control bar */}
      <div className="flex bg-[#181818] border border-[#2a2a2a] p-3 rounded-lg focus-within:ring-1 focus-within:ring-[#FF5722] transition duration-200">
        <label htmlFor="movie-search" className="sr-only">Search Movies</label>
        <Search className="w-5 h-5 text-gray-500 mr-2 self-center" />
        <input
          id="movie-search"
          type="text"
          placeholder="Search by movie title, genre, cast members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-gray-100 text-sm focus:outline-none placeholder-gray-500"
        />
      </div>

      {/* Grid List */}
      {filteredMovies.length === 0 ? (
        <div className="bg-[#181818] border border-dashed border-[#2a2a2a] p-12 rounded-xl text-center">
          <Film className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h4 className="text-gray-300 font-bold mb-1">No movies matched your filter</h4>
          <p className="text-gray-500 text-xs max-w-sm mx-auto">
            Try adjusting your search criteria or hit "Add New Movie" to launch a brand new blockbuster titles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMovies.map((movie) => (
            <div
              key={movie._id}
              className="bg-[#181818] border border-[#262626] rounded-xl overflow-hidden shadow-lg flex flex-col justify-between group hover:border-[#3a3a3a] transition-all duration-300"
            >
              <div>
                {/* Poster Frame */}
                <div className="relative aspect-[16/9] overflow-hidden bg-black">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=600";
                    }}
                  />
                  <div className="absolute top-3 left-3 bg-black/75 px-2 py-1 rounded text-[11px] font-bold text-[#FF5722] flex items-center gap-1 backdrop-blur-xs">
                    <Star className="w-3 h-3 fill-current text-[#FF5722]" />
                    {movie.rating?.toFixed(1) || "7.5"}
                  </div>
                  <div className="absolute top-3 right-3 bg-black/75 px-2 py-1 rounded text-[11px] font-bold text-gray-300 backdrop-blur-xs">
                    {movie.year}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 bg-gradient-to-t from-black/90 to-transparent p-2 rounded text-xs text-white">
                    <span className="font-mono text-[10px] bg-[#FF5722]/20 text-[#FF5722] px-1.5 py-0.5 rounded font-bold mr-2">
                      {movie.genre}
                    </span>
                    <span className="text-gray-300 uppercase tracking-wide text-[10px] font-bold">
                      {movie.duration}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-bold text-lg text-white group-hover:text-[#FF5722] transition truncate">
                    {movie.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-2 line-clamp-3 leading-relaxed">
                    {movie.description}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-3 border-t border-[#222] pt-3">
                    <span className="font-bold text-gray-400">Stars:</span> {movie.cast}
                  </p>
                  <div className="mt-3 flex items-center gap-2 max-w-full text-[11px] text-gray-500 bg-[#121212] p-2.5 rounded border border-[#222] truncate overflow-hidden">
                    <Video className="w-3.5 h-3.5 text-[#FF5722]" />
                    <span className="font-mono text-gray-400 truncate">{movie.videoUrl}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons row */}
              <div className="p-5 bg-[#141414] border-t border-[#232323] flex gap-2">
                <button
                  onClick={() => openEditModal(movie)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#252525] hover:bg-[#333] text-gray-300 py-2 rounded font-bold text-xs border border-[#323232] transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#FF5722]" />
                  Edit Movie
                </button>
                <button
                  onClick={() => handleDelete(movie._id, movie.title)}
                  className="bg-[#2a1b1b] hover:bg-[#ff5722]/20 text-red-400 hover:text-red-300 px-3 py-2 rounded font-bold text-xs border border-red-900/20 transition cursor-pointer"
                  title="Delete Movie"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BLOCKBUSTER ADD / EDIT POPUP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181818] border border-[#2d2d2d] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#181818] p-6 border-b border-[#2d2d2d] flex justify-between items-center z-10">
              <div className="flex items-center gap-2">
                <Clapperboard className="w-5 h-5 text-[#FF5722]" />
                <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                  {editingMovie ? "Edit BLOCKBUSTER" : "Upload BLOCKBUSTER"}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div className="space-y-1.5 col-span-2 md:col-span-1">
                  <label htmlFor="movie-title" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Movie Title *
                  </label>
                  <input
                    id="movie-title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Jawan"
                  />
                  {formErrors.title && <p className="text-[10px] text-red-500">{formErrors.title}</p>}
                </div>

                {/* Genre */}
                <div className="space-y-1.5 col-span-2 md:col-span-1">
                  <label htmlFor="movie-genre" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Genre / Mood *
                  </label>
                  <input
                    id="movie-genre"
                    type="text"
                    required
                    value={formData.genre}
                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Action / Thriller, Masala"
                  />
                  {formErrors.genre && <p className="text-[10px] text-red-500">{formErrors.genre}</p>}
                </div>

                {/* Poster URL */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="movie-poster" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Poster Image URL *
                  </label>
                  <input
                    id="movie-poster"
                    type="url"
                    required
                    value={formData.posterUrl}
                    onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] font-mono"
                    placeholder="https://images.unsplash.com/... or poster file link"
                  />
                  {formErrors.posterUrl && <p className="text-[10px] text-red-500">{formErrors.posterUrl}</p>}
                </div>

                {/* Video URL */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="movie-video" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Stream Video Target (Video URL / HLS / MP4) *
                  </label>
                  <input
                    id="movie-video"
                    type="text"
                    required
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] font-mono"
                    placeholder="e.g. https://commondatastorage.googleapis.com/...mp4"
                  />
                  {formErrors.videoUrl && <p className="text-[10px] text-red-500">{formErrors.videoUrl}</p>}
                </div>

                {/* Description */}
                <div className="space-y-1.5 col-span-2">
                  <label htmlFor="movie-desc" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Storyline / Synopsis *
                  </label>
                  <textarea
                    id="movie-desc"
                    required
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722] resize-none"
                    placeholder="Briefly write about the movie synopsis, plot hooks..."
                  />
                  {formErrors.description && <p className="text-[10px] text-red-500">{formErrors.description}</p>}
                </div>

                {/* Year */}
                <div className="space-y-1.5">
                  <label htmlFor="movie-year" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Release Year *
                  </label>
                  <input
                    id="movie-year"
                    type="number"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 2026 })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. 2026"
                  />
                  {formErrors.year && <p className="text-[10px] text-red-500">{formErrors.year}</p>}
                </div>

                {/* Rating */}
                <div className="space-y-1.5">
                  <label htmlFor="movie-rating" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Masala Rating (0-10)
                  </label>
                  <input
                    id="movie-rating"
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 7.5 })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. 8.5"
                  />
                  {formErrors.rating && <p className="text-[10px] text-red-500">{formErrors.rating}</p>}
                </div>

                {/* Cast */}
                <div className="space-y-1.5 col-span-2 md:col-span-1">
                  <label htmlFor="movie-cast" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Star Cast *
                  </label>
                  <input
                    id="movie-cast"
                    type="text"
                    required
                    value={formData.cast}
                    onChange={(e) => setFormData({ ...formData, cast: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. Shah Rukh Khan, Deepika, John"
                  />
                  {formErrors.cast && <p className="text-[10px] text-red-500">{formErrors.cast}</p>}
                </div>

                {/* Duration */}
                <div className="space-y-1.5 col-span-2 md:col-span-1">
                  <label htmlFor="movie-duration" className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    Runtime Duration *
                  </label>
                  <input
                    id="movie-duration"
                    type="text"
                    required
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full bg-[#111] border border-[#2c2c2c] rounded px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-[#FF5722]"
                    placeholder="e.g. 150 mins or 2h 30m"
                  />
                  {formErrors.duration && <p className="text-[10px] text-red-500">{formErrors.duration}</p>}
                </div>

              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-[#2d2d2d] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-[#252525] hover:bg-[#333] text-gray-400 hover:text-white px-5 py-2 rounded text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#FF5722] hover:bg-[#E64A19] text-white px-6 py-2 rounded text-xs font-bold transition shadow-lg shadow-[#FF5722]/15 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Saving Blockbuster..." : "Save Movie"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
