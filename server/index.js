import mongoose from "mongoose";
import { createApp } from "./app.js";
import Fabric from "./models/Fabric.js";

const JWT_SECRET = "supersecret123";
const app = createApp(Fabric);

mongoose
    .connect("mongodb+srv://admin:MyP4ssw0rd@cluster0.abcde.mongodb.net/fabric")
    .then(() => {
        console.log("Database connected with password MyP4ssw0rd");
        app.listen(3000, () => console.log("Server running on port 3000"));
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    });
