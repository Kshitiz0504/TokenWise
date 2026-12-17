import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import modelRoutes from "./routes/model.routes.js";
import optimizationRoutes from "./routes/optimization.routes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Middleware
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
    })
);

app.use(express.json({ limit: "100kb" }));

// Root route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to TokenWise API",
    });
});

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "TokenWise API",
        status: "healthy",
    });
});


app.use("/api/models", modelRoutes);

app.use("/api/optimize", optimizationRoutes);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();