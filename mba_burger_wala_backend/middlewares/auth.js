import ErrorHandler from "../utils/ErrorHandler.js";

export const isAuthenticated = (req, res, next) => {
    const token = req.cookies["passport_gauth_server_side_session"];
    // console.log(token)

    if(!token) {
        // return next()
        // return res.status(400).json({}) // do error handling in any of the ways
        return next(new ErrorHandler("Not logged in.", 401))
    }
    next();
}

export const isAdmin = (req, res, next) => {
    const user = req.user;

    if(user.role !== "admin") {
        return next(new ErrorHandler(
            "Only admin allowed", 401
        ))
    }

    return next();
}