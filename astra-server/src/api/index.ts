import express from "express";
import cors from "cors";

import { errorHandler } from "./middleware/error-handler.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import projectsRoutes from "./routes/projects.routes.js";
import tasksRoutes from "./routes/tasks.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import tagsRoutes from "./routes/tags.routes.js";
import notesRoutes from "./routes/notes.routes.js";
import timeEntriesRoutes from "./routes/time-entries.routes.js";
import searchRoutes from "./routes/search.routes.js";
import { handleSSE } from "./sse/event-bus.js";

const app = express();
const port = parseInt(process.env.API_PORT ?? "3001", 10);

app.use(cors());
app.use(express.json());

// Routes
app.use("/api", dashboardRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/events", calendarRoutes);
app.use("/api/tags", tagsRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/time-entries", timeEntriesRoutes);
app.use("/api/search", searchRoutes);

// SSE endpoint
app.get("/api/sse", handleSSE);

// Error handler
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Astra API server listening on port ${port}`);
});

export default app;
