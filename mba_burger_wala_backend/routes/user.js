import express from "express";
import passport from "passport";
import { getAdminStats, getAllUsersForAdmin, getMyProfile, logout } from "../controllers/user.js";
import { isAdmin, isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// when user goes to googlelogin,he is sent to google login page
router.get("/googlelogin", 
    passport.authenticate(
        "google", 
        {
            scope: ["profile"],
        }
    )
)

router.get("/google/callback", 
    passport.authenticate("google", {
        scope: ["profile"],
        successRedirect: process.env.FRONTEND_URL,
        failureFlash: "/login"
    }),
    (req, res, next) => {
        res.send("logged in")
    }
)

router.get("/me", isAuthenticated, getMyProfile)

router.get("/logout", logout)

// Admin routes
router.get("/admin/users", isAuthenticated, isAdmin, getAllUsersForAdmin);
router.get("/admin/stats", isAuthenticated, isAdmin, getAdminStats);

export default router;

// The connect.sid cookie (with the session ID) is stored in the browser for each user, associated with your frontend at localhost:3000.
// When the browser makes requests to your backend at localhost:4000, it sends the connect.sid cookie.
// Your backend (localhost:4000) uses the session ID from the cookie to look up the user’s session info in its server-side session storage.
// If 3 users are logged in, your backend has 3 separate session records, each with its own session ID and user info.
// Summary:

// Cookie with session ID: stored in browser (frontend).
// Session data: stored on backend (server).
// Each logged-in user gets a unique session and session data on the backend.
