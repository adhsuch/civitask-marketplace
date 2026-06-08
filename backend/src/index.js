// Memuat & memvalidasi env (JWT_SECRET, DATABASE_URL) harus paling awal.
const config = require("./config/env");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes");
const taskRoutes = require("./routes/task.routes");
const applicationRoutes = require("./routes/application.routes");
const reviewRoutes = require("./routes/review.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const userRoutes = require("./routes/user.routes");

const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
  }
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

io.on("connection", (socket) => {
  console.log("Client connected to socket:", socket.id);
  socket.on("joinTask", (taskId) => {
    socket.join(`task_${taskId}`);
    console.log(`Socket ${socket.id} joined task_${taskId}`);
  });
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Security headers (clickjacking, MIME-sniffing, dsb)
app.use(helmet());

// Hanya izinkan origin frontend yang terdaftar (bukan "*")
app.use(cors({ origin: config.allowedOrigins }));

// Batasi ukuran body agar tidak bisa dijadikan vektor DoS
app.use(express.json({ limit: "10kb" }));

// Rate limit ketat khusus endpoint auth (anti brute-force login/register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10, // maks 10 percobaan per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." },
});

// Rate limit umum yang lebih longgar untuk seluruh API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

app.use("/api/auth", authLimiter, authRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/tasks", taskRoutes);

app.use("/api/applications", applicationRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "CIVITASK API RUNNING",
  });
});

server.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});