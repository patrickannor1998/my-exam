import mongoose from "mongoose";

const fabricSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [3, "Name must be at least 3 characters"],
            maxlength: [60, "Name must be at most 60 characters"],
        },
        price: {
            type: Number,
            min: [0, "Price cannot be negative"],
            default: 0,
        },
        status: {
            type: String,
            enum: { values: ["local", "imported"], message: "Status must be local or imported" },
            default: "local",
        },
        inStock: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model("Fabric", fabricSchema);
