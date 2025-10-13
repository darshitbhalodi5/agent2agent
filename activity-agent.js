import express from "express";
import cors from "cors";
import {
  activityServer,
  activityAgentCard,
} from "./src/servers/activity-server.js";

const app = express();
const PORT = 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Agent card endpoint
app.get("/.well-known/agent.json", (req, res) => {
  res.json(activityAgentCard);
});

// Main A2A endpoint
app.post("/api/a2a", async (req, res) => {
  try {
    const response = await activityServer.handleRequest(req.body);
    res.json(response);
  } catch (error) {
    res.status(400).json({
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: "Invalid request format" }],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    agent: "Activity Agent",
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎯 Activity Agent running on http://localhost:${PORT}`);
  console.log(`📋 Agent Card: http://localhost:${PORT}/.well-known/agent.json`);
  console.log(`🔗 A2A Endpoint: http://localhost:${PORT}/api/a2a`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
});
