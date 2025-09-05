import express, { urlencoded } from "express";
import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import { configDotenv } from "dotenv";
import { connectPassport } from "./utils/Provider.js";
import session from "express-session";
import passport from "passport";
import {errorMiddleware} from "./middlewares/errorMiddleware.js"
import cookieParser from "cookie-parser";
import cors from "cors"

const app = express();
// inside app.use(), Pass the function itself, not func(), unless
// the function is designed to return another middleware.

export default app;

configDotenv({
    path: "./config/config.env"
})

// Initializing Middlewares
app.use(cookieParser())

// ****** SESSION n PASSPORT MIDDLEWARE ********
// this stores the session data server-side
app.use(session(
    {
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: process.env.NODE_ENV === "development" ? false :  true,
            httpOnly: process.env.NODE_ENV === "development" ? false :  true,
            sameSite: process.env.NODE_ENV === "development" ? false :  "none"
        },
        name: "passport_gauth_server_side_session"
    }
))

app.use(express.json())
app.use(urlencoded({
    extended: true,
}))

app.use(cors({
    credentials: true,
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"]
}))

connectPassport()

// passport initialized and session support enabled
// session id stored in a cookie on client
// didn't even use passport session yet
app.use(passport.authenticate("session"))
app.use(passport.initialize())
app.use(passport.session())
// ******** END ********

app.enable("trust proxy"); // make sure to pass this
// when u login through google, u will get redirected to FRONTEND_URL but u wont get cookie

// Importing routes
import userRoutes from "./routes/user.js";
import orderRoutes from "./routes/order.js";


app.use("/api/v1", userRoutes)
app.use("/api/v1", orderRoutes)

// AI-powered search endpoint
app.post("/api/search", async (req, res) => {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: "Query required" });

    // Load dishes info as context
    let dishesContext = "";
    try {
        const dishesPath = path.join(__dirname, "utils", "dishes.json");
        const dishesData = JSON.parse(fs.readFileSync(dishesPath, "utf-8"));
        dishesContext = dishesData.map(d => `${d.name}: ${d.description}`).join("\n");
    } catch (e) {
        dishesContext = "";
    }

    // Prepare prompt for Hugging Face
    const prompt = `Dishes Info:\n${dishesContext}\n\nUser Query: ${query}`;

    const HF_API_KEY = process.env.HF_API_KEY;
    const model = "google/flan-t5-base";
    try {
        const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${HF_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ inputs: prompt })
        });
        const result = await response.json();
        let output = [];
        if (Array.isArray(result)) {
            output = result.map(r => r.generated_text || r.text || JSON.stringify(r));
        } else if (result.generated_text) {
            output = [result.generated_text];
        } else if (result[0]?.generated_text) {
            output = [result[0].generated_text];
        } else {
            output = [JSON.stringify(result)];
        }
        res.json({ results: output });
    } catch (err) {
        res.status(500).json({ error: "AI search failed" });
    }
});

// Using Error Middleware
// whenever a error occurs, express looks for middleware
// with 4 args and calls it.
// whenever you call next(err)
app.use(errorMiddleware)
