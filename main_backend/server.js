
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./config/db");
require("./config/firebase");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const feedRoutes = require("./routes/feed.routes");
const adminRoutes = require("./routes/admin.routes");
const marketingRoutes = require("./routes/marketing.routes");
const interactionRoutes = require("./routes/interaction.routes");

const http = require("http");
const { Server } = require("socket.io");

const app = express();
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://inked-news-frontend.onrender.com"
    ],
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Middleware
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://inkedfact.online",
    "https://www.inkedfact.online",
    "https://inked-news-frontend.onrender.com",
  ],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());

// Homepage route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NewsPulse Main Backend is running successfully!",
    status: "online"
  });
});

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy"
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api", feedRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/interactions", interactionRoutes);
app.use("/api", marketingRoutes);

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
