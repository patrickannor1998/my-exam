import request from "supertest";
import { createApp } from "../server/app";
const { makeFabric } = require("./fakeFabric");

let app;
beforeEach(() => {
    app = createApp(makeFabric());
});

describe("Server: the API", () => {
    test("1. GET /api/fabrics lists all fabric, newest first", async () => {
        const res = await request(app).get("/api/fabrics");
        expect(res.status).toBe(200);
        expect(res.body.map((f) => f._id)).toEqual(["f2", "f3", "f1"]);
    });

    test("2. GET /api/fabrics?status=imported filters by status", async () => {
        const res = await request(app).get("/api/fabrics?status=imported");
        expect(res.body.map((f) => f.name)).toEqual(["Wax"]);
    });

    test("3. GET /api/fabrics?inStock=true shows only fabric in stock", async () => {
        const res = await request(app).get("/api/fabrics?inStock=true");
        expect(res.body.map((f) => f._id)).toEqual(["f2", "f1"]);
    });

    test("4. GET /api/fabrics/:id returns one fabric", async () => {
        const res = await request(app).get("/api/fabrics/f1");
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Kente");
    });

    test("5. GET a fabric that does not exist is a 404 with a JSON error", async () => {
        const res = await request(app).get("/api/fabrics/f99");
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: "Fabric not found" });
    });

    test("6. GET with a badly formed id is a 400 (not a 500)", async () => {
        const res = await request(app).get("/api/fabrics/abc");
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Invalid id" });
    });

    test("7. POST creates a fabric and answers 201", async () => {
        const res = await request(app).post("/api/fabrics").send({ name: "  Batik ", price: 38 });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ name: "Batik", price: 38 });
        const list = await request(app).get("/api/fabrics");
        expect(list.body).toHaveLength(4);
    });

    test("8. POST only saves the allowed fields (no isAdmin, no chosen _id)", async () => {
        const res = await request(app).post("/api/fabrics").send({ name: "Batik", isAdmin: true, _id: "hack" });
        expect(res.body).not.toHaveProperty("isAdmin");
        expect(res.body._id).not.toBe("hack");
    });

    test("9. POST without a name is a 400 with the validation message", async () => {
        const res = await request(app).post("/api/fabrics").send({ price: 10 });
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Name is required" });
    });

    test("10. POST with a negative price is a 400", async () => {
        const res = await request(app).post("/api/fabrics").send({ name: "Batik", price: -5 });
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Price cannot be negative" });
    });

    test("11. POST with broken JSON is a 400 JSON error (not an HTML page)", async () => {
        const res = await request(app).post("/api/fabrics").set("Content-Type", "application/json").send('{"name": "Broken');
        expect(res.status).toBe(400);
        expect(res.headers["content-type"]).toMatch(/json/);
        expect(typeof res.body.error).toBe("string");
    });

    test("12. PATCH /:id/stock changes inStock and returns the UPDATED fabric", async () => {
        const res = await request(app).patch("/api/fabrics/f1/stock").send({ inStock: false });
        expect(res.status).toBe(200);
        expect(res.body.inStock).toBe(false);
    });

    test("13. PATCH on a missing fabric is a 404", async () => {
        const res = await request(app).patch("/api/fabrics/f99/stock").send({ inStock: false });
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: "Fabric not found" });
    });

    test("14. DELETE removes the fabric and answers 204", async () => {
        const res = await request(app).delete("/api/fabrics/f1");
        expect(res.status).toBe(204);
        const after = await request(app).get("/api/fabrics/f1");
        expect(after.status).toBe(404);
    });

    test("15. DELETE on a missing fabric is a 404", async () => {
        const res = await request(app).delete("/api/fabrics/f99");
        expect(res.status).toBe(404);
    });

    test("16. an unknown URL gives a 404 JSON error", async () => {
        const res = await request(app).get("/api/nothing-here");
        expect(res.status).toBe(404);
        expect(res.headers["content-type"]).toMatch(/json/);
        expect(res.body.error).toMatch(/not found/i);
    });

    test("17. an unexpected database error is a 500 that does NOT leak details", async () => {
        const broken = createApp(makeFabric({ failFind: true }));
        const res = await request(broken).get("/api/fabrics");
        expect(res.status).toBe(500);
        expect(res.body).toEqual({ error: "Server error" });
        expect(JSON.stringify(res.body)).not.toMatch(/hunter2|mongodb|ECONNREFUSED/);
    });
});
