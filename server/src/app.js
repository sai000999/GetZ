const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
const { env } = require("./config/env");
const { errorHandler } = require("./middleware/error");
const authRoutes = require("./routes/auth.routes");
const postRoutes = require("./routes/posts.routes");
const userRoutes = require("./routes/users.routes");
const notificationRoutes = require("./routes/notifications.routes");
const searchRoutes = require("./routes/search.routes");

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, name: "GetZ API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/search", searchRoutes);

app.use(errorHandler);

module.exports = { app };
