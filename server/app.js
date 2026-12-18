import express from "express";
import cors from "cors";

// Makes an error that the error handler is allowed to show to the client
function httpError(status, message) {
    return Object.assign(new Error(message), { publicStatus: status });
}

// The Express app. The Fabric model is passed in, so the tests can give it a fake one.
export function createApp(Fabric, { clientUrl } = {}) {
    const app = express();

    // Without a clientUrl, no other website is allowed (cors would otherwise allow them all)
    app.use(cors({ origin: clientUrl || false }));
    app.use(express.json());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // GET /api/fabrics?status=imported&inStock=true   newest first
    app.get("/api/fabrics", async (req, res, next) => {
        try {
            const { status, inStock } = req.query;
            const filter = {};
            // Only plain text: ?status[$ne]=local would arrive as an object and reach the database
            if (typeof status === "string" && status) filter.status = status;
            if (inStock === "true") filter.inStock = true;
            if (inStock === "false") filter.inStock = false;

            const fabric = await Fabric.find(filter).sort({ createdAt: -1 });
            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    app.get("/api/fabrics/:id", async (req, res, next) => {
        try {
            const fabric = await Fabric.findById(req.params.id);
            if (!fabric) throw httpError(404, "Fabric not found");
            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // Only name, price, status and inStock may be set by the client
    app.post("/api/fabrics", async (req, res, next) => {
        try {
            const { name, price, status, inStock } = req.body;
            const fabric = await Fabric.create({ name, price, status, inStock });
            res.status(201).json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // PATCH /api/fabrics/:id/stock   body: { inStock: false }
    app.patch("/api/fabrics/:id/stock", async (req, res, next) => {
        try {
            const { inStock } = req.body;
            if (typeof inStock !== "boolean") throw httpError(400, "inStock must be true or false");

            const fabric = await Fabric.findByIdAndUpdate(req.params.id, { inStock }, { new: true });
            if (!fabric) throw httpError(404, "Fabric not found");
            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    app.delete("/api/fabrics/:id", async (req, res, next) => {
        try {
            const fabric = await Fabric.findByIdAndDelete(req.params.id);
            if (!fabric) throw httpError(404, "Fabric not found");
            res.status(204).end();
        } catch (error) {
            next(error);
        }
    });

    // No route above matched
    app.use((req, res, next) => {
        next(httpError(404, "Route not found"));
    });

    // Every error ends up here. Express knows it is an error handler because it has 4 parameters.
    app.use((error, req, res, next) => {
        if (error.publicStatus) {
            return res.status(error.publicStatus).json({ error: error.message });
        }
        if (error.name === "CastError") {
            return res.status(400).json({ error: "Invalid id" });
        }
        if (error.name === "ValidationError") {
            // Mongoose keeps one message per field in error.errors
            const messages = Object.values(error.errors || {}).map((problem) => problem.message);
            return res.status(400).json({ error: messages.join(", ") || error.message });
        }
        if (error.type === "entity.parse.failed") {
            return res.status(400).json({ error: "Invalid JSON" });
        }
        res.status(500).json({ error: "Server error" });
    });

    return app;
}
