import mongoose from "mongoose";

const schema = new mongoose.Schema({
    name: String,
    photo: String,
    // dont use id as a field here as
    // mongodb has _id as ObjectId
    // and .id gives its string version
    // keep a custom field named id
    // can cause confusion and conflicts
    // so not a good practice
    googleId: {
        type: String,
        default: null,
        unique: true
    },
    role: {
        type: "String",
        enum: ["admin", "user"],
        default: "user"
    },
    createdAt: {
        type: Date,
        default: Date.now(),
    }
})

export const User = mongoose.model("User", schema);