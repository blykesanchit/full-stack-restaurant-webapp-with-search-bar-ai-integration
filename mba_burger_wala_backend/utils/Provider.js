import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import passport from "passport";
import {User} from "../models/User.js";

export const connectPassport = () => {
    passport.use("google", new GoogleStrategy({
        clientID: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        callbackURL: process.env.CLIENT_CALLBACK_URL
    }, 
    async function (accessToken, refreshToken, profile, done) {
        // done is a callback function after this
        // here i can create a new user or find him
        // when user logs in then this will run
        try {
            let user = await User.findOne({
                googleId: profile.id
            });
            if(!user) {
                user  = await User.create({
                    name: profile.displayName,
                    googleId: profile.id,
                    photo: profile.photos && profile.photos[0] ? profile.photos[0].value : ""
                });
            }
            console.log(user)
            return done(null, user);
        } catch(err) {
            console.log(err);
            return done(err, null);
        }
    }))

    passport.serializeUser((user, done) => {
    // Runs when a user logs in.
    // Decides what user info to store in the session (usually just a user ID).
    // done(null, user) saves the whole user object in the session 
    // (not recommended for large objects; usually you save just user.id).
        console.log("serialize",user)
        done(null, user.id)
    })

    passport.deserializeUser(async (id, done) => {
        // Runs on every request after login.
        // Gets the user info from the session.
        // You can use async if you need to fetch user details from a database 
        // (e.g., User.findById(id)).
        // In your code, it just returns the user object from the session.
        try {
            const user = await User.findById(id);
            
            console.log("deserialize")
            done(null, user) //  err, data_to_send
        } catch(err) {
            console.log("hi")
            done(err, null);
        }
    })
}