import express from "express";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "masalaflix-super-secret-admin-key";

app.use(express.json());

// ==========================================
// MOCK PERSISTENCE STORE (Fallback DB Engine)
// ==========================================
let mockUsers = [
  {
    _id: "u1",
    name: "MasalaFlix Administrator",
    email: "admin@masalaflix.com",
    role: "admin",
    // bcrypt hash for 'admin123'
    password: "$2b$10$64SROVVY5UBUXXhxpb5Cu.h1LMXKFewhaxzmLCtXqs56x00piJv4W", 
    createdAt: new Date("2026-01-01").toISOString(),
  },
  {
    _id: "u2",
    name: "Ganesh Kumar",
    email: "ganeshkumarff4794@gmail.com",
    role: "user",
    password: "$2b$10$64SROVVY5UBUXXhxpb5Cu.h1LMXKFewhaxzmLCtXqs56x00piJv4W",
    createdAt: new Date("2026-06-15").toISOString(),
  },
  {
    _id: "u3",
    name: "Rahul Sharma",
    email: "rahul.sharma@gmail.com",
    role: "user",
    password: "$2b$10$64SROVVY5UBUXXhxpb5Cu.h1LMXKFewhaxzmLCtXqs56x00piJv4W",
    createdAt: new Date("2026-05-12").toISOString(),
  },
  {
    _id: "u4",
    name: "Pooja Patel",
    email: "pooja.patel@gmail.com",
    role: "user",
    password: "$2b$10$64SROVVY5UBUXXhxpb5Cu.h1LMXKFewhaxzmLCtXqs56x00piJv4W",
    createdAt: new Date("2026-03-24").toISOString(),
  },
  {
    _id: "u5",
    name: "Kajol Devgan",
    email: "kajol.devgan@gmail.com",
    role: "user",
    password: "$2b$10$64SROVVY5UBUXXhxpb5Cu.h1LMXKFewhaxzmLCtXqs56x00piJv4W",
    createdAt: new Date("2026-02-18").toISOString(),
  }
];

let mockMovies = [
  {
    _id: "m1",
    title: "Pathaan",
    description: "An Indian secret agent goes head-to-head with a rogue commando who has cataclysmic plans for his country.",
    posterUrl: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=600&auto=format&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    genre: "Action / Thriller",
    year: 2023,
    cast: "Shah Rukh Khan, Deepika Padukone, John Abraham",
    duration: "146 mins",
    rating: 8.2,
    createdAt: new Date("2026-01-10").toISOString(),
  },
  {
    _id: "m2",
    title: "3 Idiots",
    description: "Two friends search for their long-lost companion. They revisit their college days and recall the memories of their friend who inspired them to think differently.",
    posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    genre: "Comedy / Drama",
    year: 2009,
    cast: "Aamir Khan, R. Madhavan, Kareena Kapoor, Sharman Joshi",
    duration: "170 mins",
    rating: 9.0,
    createdAt: new Date("2026-01-15").toISOString(),
  },
  {
    _id: "m3",
    title: "Jawan",
    description: "A high-octane action thriller which outlines the emotional journey of a man who is set to rectify the wrongs in the society.",
    posterUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=600&auto=format&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    genre: "Action / Drama",
    year: 2023,
    cast: "Shah Rukh Khan, Nayanthara, Vijay Sethupathi",
    duration: "169 mins",
    rating: 8.4,
    createdAt: new Date("2026-02-05").toISOString(),
  }
];

let mockWebseries = [
  {
    _id: "ws1",
    title: "Sacred Games",
    description: "A link in their pasts leads an honest cop to a fugitive gang boss, whose cryptic warning spurs the officer on a quest to save Mumbai from cataclysm.",
    posterUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    genre: "Crime / Thriller",
    year: 2018,
    cast: "Saif Ali Khan, Nawazuddin Siddiqui, Radhika Apte",
    rating: 8.6,
    createdAt: new Date("2026-01-20").toISOString(),
  },
  {
    _id: "ws2",
    title: "Mirzapur",
    description: "A shocking incident at a wedding procession ignites a series of events, entangling the lives of two families in the lawless city of Mirzapur.",
    posterUrl: "https://images.unsplash.com/photo-1542204172-e7052809a937?q=80&w=600&auto=format&fit=crop",
    genre: "Action / Crime",
    year: 2018,
    cast: "Pankaj Tripathi, Ali Fazal, Divyenndu",
    rating: 8.5,
    createdAt: new Date("2026-02-01").toISOString(),
  }
];

let mockEpisodes = [
  {
    _id: "ep1",
    webseriesId: "ws1",
    seasonNumber: 1,
    episodeNumber: 1,
    title: "Aswatthama",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?q=80&w=400&auto=format&fit=crop",
    createdAt: new Date("2026-01-20").toISOString(),
  },
  {
    _id: "ep2",
    webseriesId: "ws1",
    seasonNumber: 1,
    episodeNumber: 2,
    title: "Halahala",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=400&auto=format&fit=crop",
    createdAt: new Date("2026-01-21").toISOString(),
  },
  {
    _id: "ep3",
    webseriesId: "ws1",
    seasonNumber: 2,
    episodeNumber: 1,
    title: "Matsya",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=400&auto=format&fit=crop",
    createdAt: new Date("2026-01-25").toISOString(),
  },
  {
    _id: "ep4",
    webseriesId: "ws2",
    seasonNumber: 1,
    episodeNumber: 1,
    title: "Jhansi Ki Rani",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=400&auto=format&fit=crop",
    createdAt: new Date("2026-02-01").toISOString(),
  },
  {
    _id: "ep5",
    webseriesId: "ws2",
    seasonNumber: 1,
    episodeNumber: 2,
    title: "Guddu Bablu",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?q=80&w=400&auto=format&fit=crop",
    createdAt: new Date("2026-02-02").toISOString(),
  }
];

// ==========================================
// MONGOOSE SCHEMAS & CONFIG
// ==========================================
let useLocalDb = true;

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  createdAt: { type: Date, default: Date.now },
});

const MovieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  posterUrl: { type: String, required: true },
  videoUrl: { type: String, required: true },
  genre: { type: String, required: true },
  year: { type: Number, required: true },
  cast: { type: String, required: true },
  duration: { type: String, required: true },
  rating: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

const WebseriesSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  posterUrl: { type: String, required: true },
  genre: { type: String, required: true },
  year: { type: Number, required: true },
  cast: { type: String, required: true },
  rating: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

const EpisodeSchema = new mongoose.Schema({
  webseriesId: { type: String, required: true },
  seasonNumber: { type: Number, required: true },
  episodeNumber: { type: Number, required: true },
  title: { type: String, required: true },
  videoUrl: { type: String, required: true },
  thumbnailUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const MongoUser = mongoose.model("User", UserSchema, "users");
const MongoMovie = mongoose.model("Movie", MovieSchema, "movies");
const MongoWebseries = mongoose.model("Webseries", WebseriesSchema, "webseries");
const MongoEpisode = mongoose.model("Episode", EpisodeSchema, "episodes");

// Attempt Connection to MongoDB Atlas
const initDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri || mongoUri.includes("username:password")) {
    console.log("⚠️ No valid MONGODB_URI found. Initializing with local-persistence memory mode.");
    useLocalDb = true;
    return;
  }

  try {
    console.log("🔄 Connecting to MongoDB Atlas...");
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("✅ Successfully connected to MongoDB Atlas!");
    useLocalDb = false;

    // Seed default admin in MongoDB if it doesn't exist
    const adminCheck = await MongoUser.findOne({ role: "admin" });
    if (!adminCheck) {
      console.log("🌱 Database is connected but empty. Seeding initial admin to Atlas...");
      // Hash password
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await MongoUser.create({
        name: "MasalaFlix Administrator",
        email: "admin@masalaflix.com",
        password: hashedPassword,
        role: "admin",
      });
      // Optionally seed movies & webseries
      await MongoMovie.insertMany(mockMovies.map(({_id, ...rest}) => rest));
      await MongoWebseries.insertMany(mockWebseries.map(({_id, ...rest}) => rest));
      
      // Seed episodes matching seeded series
      const seededSeries = await MongoWebseries.find();
      if (seededSeries.length >= 2) {
        const ws1Id = seededSeries[0]._id.toString();
        const ws2Id = seededSeries[1]._id.toString();
        
        const seededEpisodes = mockEpisodes.map(ep => {
          const { _id, ...rest } = ep;
          return {
            ...rest,
            webseriesId: ep.webseriesId === "ws1" ? ws1Id : ws2Id
          };
        });
        await MongoEpisode.insertMany(seededEpisodes);
      }
      console.log("🌱 seeded successfully!");
    }
  } catch (error: any) {
    console.error("❌ MongoDB Atlas connection failed. Falling back to local state engine. Error:", error.message);
    useLocalDb = true;
  }
};

// Fire initial connection but don't block start process so dev environment loads perfectly
initDatabase();

// ==========================================
// AUTHORIZATION MIDDLEWARE
// ==========================================
const authenticateAdmin = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Forbidden. Admin privileges required." });
    }
    req.admin = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid session token." });
  }
};

// ==========================================
// API ENDPOINTS
// ==========================================

// Auth Endpoint
app.post("/api/auth/login", async (req: any, res: any) => {
  const { email, password } = req.body;

  console.log(`\n🔑 --- LOGIN REQUEST RECEIVED ---`);
  console.log(`📧 Email Entered: ${email}`);
  console.log(`🔐 Password Entered: ${password}`);
  console.log(`💾 Database Mode: ${useLocalDb ? "LOCAL PERSISTENCE ENGINE" : "MONGODB ATLAS"}`);

  if (!email || !password) {
    console.log(`❌ Fail: Email or password is missing.`);
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    let user;
    if (useLocalDb) {
      console.log(`🔍 Querying user from mock list...`);
      user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    } else {
      console.log(`🔍 Querying user from MongoDB Atlas...`);
      user = await MongoUser.findOne({ email: email.toLowerCase() });
    }

    if (!user) {
      console.log(`❌ Fail: User with email "${email}" not found.`);
      return res.status(401).json({ error: "Invalid email or password." });
    }

    console.log(`✅ User Found! Name: "${user.name}", Role: "${user.role}"`);
    console.log(`🏷️ Registered Password Hash in DB: "${user.password}"`);

    // Role check
    if (user.role !== "admin") {
      console.log(`⚠️ Fail: User role is "${user.role}", must be "admin" to log in.`);
      return res.status(403).json({ error: "Forbidden. Only administrator accounts can access this console." });
    }

    // Password validation (works with both mock and mongo)
    console.log(`🔒 Comparing entered password with database hash...`);
    const isMatched = await bcrypt.compare(password, user.password);
    console.log(`📊 Comparison Result: ${isMatched ? "SUCCESS (Passwords match!)" : "FAILED (Wrong password)"}`);

    if (!isMatched) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    console.log(`🎉 Login SUCCESS for ${user.email}! Generating JWT token...`);
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      admin: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error(`❌ Internal Login Exception:`, error.message);
    res.status(500).json({ error: error.message });
  }
});

// Profile verify
app.get("/api/auth/me", authenticateAdmin, (req: any, res: any) => {
  res.json({ admin: req.admin });
});

// GET users
app.get("/api/users", authenticateAdmin, async (req: any, res: any) => {
  try {
    if (useLocalDb) {
      res.json(mockUsers.map(({ password, ...u }) => u));
    } else {
      const users = await MongoUser.find({}, { password: 0 });
      res.json(users);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== MOVIES ====================

// GET all movies
app.get("/api/movies", authenticateAdmin, async (req: any, res: any) => {
  try {
    if (useLocalDb) {
      res.json(mockMovies);
    } else {
      const movies = await MongoMovie.find().sort({ createdAt: -1 });
      res.json(movies);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ADD a movie
app.post("/api/movies", authenticateAdmin, async (req: any, res: any) => {
  const { title, description, posterUrl, videoUrl, genre, year, cast, duration, rating } = req.body;

  if (!title || !description || !posterUrl || !videoUrl || !genre || !year || !cast || !duration) {
    return res.status(400).json({ error: "Missing required movie parameters." });
  }

  try {
    const movieData = {
      title,
      description,
      posterUrl,
      videoUrl,
      genre,
      year: Number(year),
      cast,
      duration,
      rating: Number(rating) || 7.0,
      createdAt: new Date().toISOString()
    };

    if (useLocalDb) {
      const newMovie = { _id: "m_" + Date.now(), ...movieData };
      mockMovies.unshift(newMovie);
      res.status(201).json(newMovie);
    } else {
      const newMovie = await MongoMovie.create(movieData);
      res.status(201).json(newMovie);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// EDIT a movie
app.put("/api/movies/:id", authenticateAdmin, async (req: any, res: any) => {
  const { id } = req.params;
  const { title, description, posterUrl, videoUrl, genre, year, cast, duration, rating } = req.body;

  try {
    if (useLocalDb) {
      const idx = mockMovies.findIndex(m => m._id === id);
      if (idx === -1) return res.status(404).json({ error: "Movie not found" });

      mockMovies[idx] = {
        ...mockMovies[idx],
        title: title ?? mockMovies[idx].title,
        description: description ?? mockMovies[idx].description,
        posterUrl: posterUrl ?? mockMovies[idx].posterUrl,
        videoUrl: videoUrl ?? mockMovies[idx].videoUrl,
        genre: genre ?? mockMovies[idx].genre,
        year: year ? Number(year) : mockMovies[idx].year,
        cast: cast ?? mockMovies[idx].cast,
        duration: duration ?? mockMovies[idx].duration,
        rating: rating ? Number(rating) : mockMovies[idx].rating,
      };
      res.json(mockMovies[idx]);
    } else {
      const updated = await MongoMovie.findByIdAndUpdate(
        id,
        {
          title,
          description,
          posterUrl,
          videoUrl,
          genre,
          year: year ? Number(year) : undefined,
          cast,
          duration,
          rating: rating ? Number(rating) : undefined
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ error: "Movie not found" });
      res.json(updated);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE a movie
app.delete("/api/movies/:id", authenticateAdmin, async (req: any, res: any) => {
  const { id } = req.params;

  try {
    if (useLocalDb) {
      const idx = mockMovies.findIndex(m => m._id === id);
      if (idx === -1) return res.status(404).json({ error: "Movie not found" });
      mockMovies.splice(idx, 1);
      res.json({ success: true, message: "Movie deleted successfully from local store." });
    } else {
      const deleted = await MongoMovie.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Movie not found" });
      res.json({ success: true, message: "Movie deleted successfully from database." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== WEBSERIES ====================

// GET all webseries
app.get("/api/webseries", authenticateAdmin, async (req: any, res: any) => {
  try {
    if (useLocalDb) {
      res.json(mockWebseries);
    } else {
      const series = await MongoWebseries.find().sort({ createdAt: -1 });
      res.json(series);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ADD a webseries
app.post("/api/webseries", authenticateAdmin, async (req: any, res: any) => {
  const { title, description, posterUrl, genre, year, cast, rating } = req.body;

  if (!title || !description || !posterUrl || !genre || !year || !cast) {
    return res.status(400).json({ error: "Missing required series parameters." });
  }

  try {
    const seriesData = {
      title,
      description,
      posterUrl,
      genre,
      year: Number(year),
      cast,
      rating: Number(rating) || 7.5,
      createdAt: new Date().toISOString()
    };

    if (useLocalDb) {
      const newSeries = { _id: "ws_" + Date.now(), ...seriesData };
      mockWebseries.unshift(newSeries);
      res.status(201).json(newSeries);
    } else {
      const newSeries = await MongoWebseries.create(seriesData);
      res.status(201).json(newSeries);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// EDIT a webseries
app.put("/api/webseries/:id", authenticateAdmin, async (req: any, res: any) => {
  const { id } = req.params;
  const { title, description, posterUrl, genre, year, cast, rating } = req.body;

  try {
    if (useLocalDb) {
      const idx = mockWebseries.findIndex(ws => ws._id === id);
      if (idx === -1) return res.status(404).json({ error: "Webseries not found" });

      mockWebseries[idx] = {
        ...mockWebseries[idx],
        title: title ?? mockWebseries[idx].title,
        description: description ?? mockWebseries[idx].description,
        posterUrl: posterUrl ?? mockWebseries[idx].posterUrl,
        genre: genre ?? mockWebseries[idx].genre,
        year: year ? Number(year) : mockWebseries[idx].year,
        cast: cast ?? mockWebseries[idx].cast,
        rating: rating ? Number(rating) : mockWebseries[idx].rating
      };
      res.json(mockWebseries[idx]);
    } else {
      const updated = await MongoWebseries.findByIdAndUpdate(
        id,
        {
          title,
          description,
          posterUrl,
          genre,
          year: year ? Number(year) : undefined,
          cast,
          rating: rating ? Number(rating) : undefined
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ error: "Webseries not found" });
      res.json(updated);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE a webseries (and optionally associated episodes)
app.delete("/api/webseries/:id", authenticateAdmin, async (req: any, res: any) => {
  const { id } = req.params;

  try {
    if (useLocalDb) {
      const idx = mockWebseries.findIndex(ws => ws._id === id);
      if (idx === -1) return res.status(404).json({ error: "Webseries not found" });
      mockWebseries.splice(idx, 1);
      // clean episodes for this series
      mockEpisodes = mockEpisodes.filter(ep => ep.webseriesId !== id);
      res.json({ success: true, message: "Webseries and episodes deleted from local store." });
    } else {
      const deleted = await MongoWebseries.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Webseries not found" });
      // clean episodes
      await MongoEpisode.deleteMany({ webseriesId: id });
      res.json({ success: true, message: "Webseries and episodes deleted from DB." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// ==================== EPISODES ====================

// GET all episodes or get episodes for a series
app.get("/api/episodes", authenticateAdmin, async (req: any, res: any) => {
  const { webseriesId } = req.query;

  try {
    if (useLocalDb) {
      let eps = mockEpisodes;
      if (webseriesId) {
        eps = eps.filter(ep => ep.webseriesId === webseriesId);
      }
      res.json(eps);
    } else {
      const query = webseriesId ? { webseriesId } : {};
      const eps = await MongoEpisode.find(query).sort({ seasonNumber: 1, episodeNumber: 1 });
      res.json(eps);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ADD an episode
app.post("/api/episodes", authenticateAdmin, async (req: any, res: any) => {
  const { webseriesId, seasonNumber, episodeNumber, title, videoUrl, thumbnailUrl } = req.body;

  if (!webseriesId || !seasonNumber || !episodeNumber || !title || !videoUrl || !thumbnailUrl) {
    return res.status(400).json({ error: "Missing required episode parameters." });
  }

  try {
    const episodeData = {
      webseriesId,
      seasonNumber: Number(seasonNumber),
      episodeNumber: Number(episodeNumber),
      title,
      videoUrl,
      thumbnailUrl,
      createdAt: new Date().toISOString()
    };

    if (useLocalDb) {
      const newEp = { _id: "ep_" + Date.now(), ...episodeData };
      mockEpisodes.push(newEp);
      res.status(201).json(newEp);
    } else {
      const newEp = await MongoEpisode.create(episodeData);
      res.status(201).json(newEp);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE an episode
app.delete("/api/episodes/:id", authenticateAdmin, async (req: any, res: any) => {
  const { id } = req.params;

  try {
    if (useLocalDb) {
      const idx = mockEpisodes.findIndex(ep => ep._id === id);
      if (idx === -1) return res.status(404).json({ error: "Episode not found" });
      mockEpisodes.splice(idx, 1);
      res.json({ success: true, message: "Episode deleted successfully from local store." });
    } else {
      const deleted = await MongoEpisode.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Episode not found" });
      res.json({ success: true, message: "Episode deleted successfully from database." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DB Status check (to show in Admin dashboard nicely)
app.get("/api/db-health", (req, res) => {
  res.json({
    status: useLocalDb ? "mock-local" : "mongo-atlas",
    message: useLocalDb 
      ? "Using secure local mock storage because MONGODB_URI is unconfigured or failed to authorize." 
      : "Connected successfully to MongoDB Atlas production cluster."
  });
});

// ==========================================
// VITE DEV / PRODUCTION FALLBACK & START
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to port 3000 and 0.0.0.0
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 MasalaFlix Admin service serving on http://0.0.0.0:${PORT}`);
    console.log(`📡 Fallback Storage Active: ${useLocalDb}`);
  });
}

startServer();
