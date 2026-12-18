import mongoose from "mongoose";

// TODO: finish this schema (see the README: "How the app should behave")
const fabricSchema = new mongoose.Schema({
    name: String,
    price: Number,
    status: String,
    inStock: Boolean,
});

export default mongoose.model("Fabric", fabricSchema);
