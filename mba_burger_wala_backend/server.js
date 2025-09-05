import app from "./app.js";
import { connectDB } from "./config/database.js";

// best practice so it wait until connect DB is started
(async () => {
    await connectDB();

    app.get("/", (req, res, next) => {
        res.send("<h2><b><u>Working</u></b></h2>");
    });
    
    app.listen(process.env.PORT, () => {
        console.log(`LISTENING ON PORT ${process.env.PORT}, IN ${process.env.NODE_ENV} MODE`);
    });
})();

