import helmet from "helmet";
import cors from "cors";
import xss from "xss-clean";
import rateLimiter from "express-rate-limit";
import { type Tspec, TspecDocsMiddleware } from "tspec";
import express from "express";
import "express-async-errors";
import { prisma } from "./lib/prisma.ts";
import propertiesRouter from "./routes/properties.ts";
import bookingsRouter from "./routes/bookings.ts";
import notFoundMiddleware from "./middleware/not-found.ts";
import errorHandlerMiddleware from "./middleware/error-handler.ts";
const app = express();
import { config } from "dotenv";
config();

const port = process.env.PORT || 8080;
const host = process.env.host || "http://localhost:" + port;

app.set("trust proxy", 1);
app.use(
  rateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 100,
  }),
);
app.use(express.json());
app.use(helmet());
app.use(cors({ origin: "*" }));
app.use(xss());

app.get("/", (_req, res) => {
  res.send(
    `<h1>Booking API is live</h1><a href="${host}/api-docs">API Documentation</a>`,
  );
});

// API Routes
app.use("/properties", propertiesRouter);
app.use("/bookings", bookingsRouter);

const options: Tspec.InitTspecServerOptions = {
  specPathGlobs: ["src/**/**.ts"],
  tsconfigPath: "./tsconfig.json",
  specVersion: 3,
  openapi: {
    title: "Property Booking API",
    version: "1.0.0",
    description:
      "REST API for property rental booking platform - list properties, check availability, create and manage bookings.",
    servers: [
      {
        url: process.env.host!,
        description: "Host",
      },
      {
        url: "http://localhost:" + port,
        description: "Local",
      },
    ],
  },
};

app.use("/api-docs", await TspecDocsMiddleware(options));
app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

const start = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log("Database connected successfully");

    app.listen(
      port,
      () => console.log(`\nserver is listening at \nhttp://localhost:${port}`),
    );
  } catch (error: any) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

start();

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...");
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\nShutting down gracefully...");
  await prisma.$disconnect();
  process.exit(0);
});
