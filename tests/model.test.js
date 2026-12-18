import Fabric from "../server/models/Fabric";

// validate() resolves when the fabric is fine, and rejects with the problems when it is not
const problems = (doc) => doc.validate().then(() => null, (error) => error);

describe("Server: the Fabric schema", () => {
    test("1. a valid fabric passes and gets its default values", async () => {
        const fabric = new Fabric({ name: "Kente" });
        expect(await problems(fabric)).toBeNull();
        expect(fabric.price).toBe(0);
        expect(fabric.status).toBe("local");
        expect(fabric.inStock).toBe(true);
    });

    test("2. name is required", async () => {
        const error = await problems(new Fabric({}));
        expect(error.errors.name).toBeDefined();
    });

    test("3. name must be at least 3 characters, and is trimmed", async () => {
        expect((await problems(new Fabric({ name: "Ab" }))).errors.name).toBeDefined();
        expect(new Fabric({ name: "  Waakye  " }).name).toBe("Waakye");
    });

    test("4. price cannot be negative", async () => {
        const error = await problems(new Fabric({ name: "Kente", price: -5 }));
        expect(error.errors.price).toBeDefined();
    });

    test("5. status must be local or imported", async () => {
        expect((await problems(new Fabric({ name: "Kente", status: "unknown" }))).errors.status).toBeDefined();
        expect(await problems(new Fabric({ name: "Kente", status: "imported" }))).toBeNull();
    });

    test("6. the schema adds createdAt and updatedAt automatically", () => {
        expect(Fabric.schema.options.timestamps).toBeTruthy();
    });
});
