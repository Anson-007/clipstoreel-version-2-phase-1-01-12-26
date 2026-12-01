import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { healthRouter } from "./routes/health";
import { meRouter } from "./routes/me";
import { templatesRouter } from "./routes/templates";
import { watermarkRouter } from "./routes/watermark";
import { analyticsRouter } from "./routes/analytics";
import { adminRouter } from "./routes/admin";
import { musicRouter } from "./routes/music";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URLS,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "2mb" }));

app.use("/api/health", healthRouter);
app.use("/api/me", meRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/watermark", watermarkRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/music", musicRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.listen(env.PORT, () => {
  console.log(`[backend] Running on http://localhost:${env.PORT}`);
});
