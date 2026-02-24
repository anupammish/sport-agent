import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import usersRouter from "./routes/users.js";
import matchesRouter from "./routes/matches.js";
import chatRouter from "./routes/chat.js";
import notificationsRouter from "./routes/notifications.js";
import configRouter from "./routes/config.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true, provider: process.env.SPORTS_DATA_PROVIDER || "mock" }));
app.use("/api/config", configRouter);
app.use("/api/users", usersRouter);
app.use("/api/matches", matchesRouter);
app.use("/api/chat", chatRouter);
app.use("/api/notifications", notificationsRouter);

app.listen(port, () => {
  console.log(`Sports Companion API listening on http://localhost:${port}`);
});
