import { createApi } from "../client/src/api";

const BASE = "http://fabric.test";
function mockFetch(status, json) {
    global.fetch = jest.fn(async () => ({
        ok: status < 400,
        status,
        json: async () => {
            if (json === undefined) throw new Error("no body");
            return json;
        },
    }));
}
afterEach(() => jest.restoreAllMocks());

describe("Client: the API helper", () => {
    test("1. getFabric sends GET to /api/fabrics and returns the list", async () => {
        mockFetch(200, [{ _id: "f1" }]);
        expect(await createApi(BASE).getFabric()).toEqual([{ _id: "f1" }]);
        expect(global.fetch.mock.calls[0][0]).toBe(BASE + "/api/fabrics");
    });

    test("2. a bad answer throws an Error with the server's message", async () => {
        mockFetch(400, { error: "Name is required" });
        await expect(createApi(BASE).getFabric()).rejects.toThrow("Name is required");
    });

    test("3. addFabric sends POST with a JSON header and a JSON body", async () => {
        mockFetch(201, { _id: "f9" });
        await createApi(BASE).addFabric({ name: "Batik", price: 38 });
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe(BASE + "/api/fabrics");
        expect(options.method).toBe("POST");
        expect(options.headers["Content-Type"]).toBe("application/json");
        expect(JSON.parse(options.body)).toEqual({ name: "Batik", price: 38 });
    });

    test("4. removeFabric sends DELETE to /api/fabrics/:id", async () => {
        mockFetch(204);
        await createApi(BASE).removeFabric("f1");
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe(BASE + "/api/fabrics/f1");
        expect(options.method).toBe("DELETE");
    });

    test("5. removeFabric works when the server answers 204 with no body", async () => {
        mockFetch(204);
        await expect(createApi(BASE).removeFabric("f1")).resolves.not.toThrow();
    });
});
