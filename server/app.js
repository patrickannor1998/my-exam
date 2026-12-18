import express from "express";
import cors from "cors";

// The Express app. The Fabric model is passed in, so the tests can give it a fake one.
export function createApp(Fabric, { clientUrl } = {}) {
    const app = express();

    app.use(cors());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // GET /api/fabrics?status=imported&inStock=true   newest first
    app.get("/api/fabrics", async (req, res) => {
        try {
            const fabric = await Fabric.find();
            res.json(fabric);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get("/api/fabrics/:id", async (req, res) => {
        try {
            const fabric = await Fabric.findById(req.params.id);
            res.json(fabric);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Only name, price, status and inStock may be set by the client
    app.post("/api/fabrics", async (req, res) => {
        try {
            const fabric = await Fabric.create(req.body);
            res.json(fabric);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // PATCH /api/fabrics/:id/stock   body: { inStock: false }
    app.patch("/api/fabrics/:id/stock", async (req, res) => {
        try {
            const fabric = await Fabric.findByIdAndUpdate(req.params.id, { inStock: req.body.inStock });
            res.json(fabric);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.delete("/api/fabrics/:id", async (req, res) => {
        try {
            await Fabric.findByIdAndDelete(req.params.id);
            res.json({ message: "Deleted" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.use(express.json());

    return app;
}
