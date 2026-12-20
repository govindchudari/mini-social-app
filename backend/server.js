import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js"
import healthRoutes from "./routes/healthRoutes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import protect from "./middleware/authMiddleware.js";
import postRoutes from "./routes/postRoutes.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// middlewares 
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// app.get("/api/test-protected", protect, (req, res) => {
    //   res.status(200).json({
        //     success: true,
        //     message: "authenticated!",
        //     userId: req.userId
        //   });
        // });
        
app.use(notFound);
app.use(errorHandler);

app.get("/", (req,res) => {
    res.send("Welcome guys 😎");
});


const PORT = process.env.PORT;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on ${PORT}  🥳`);
    });
})