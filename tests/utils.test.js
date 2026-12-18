import { formatPrice, basketTotal, filterFabric } from "../client/src/utils";

describe("Client: helper functions", () => {
    test("1. formatPrice shows the cedi sign and 2 decimals", () => {
        expect(formatPrice(45)).toBe("GH₵ 45.00");
        expect(formatPrice(7.5)).toBe("GH₵ 7.50");
    });

    test("2. basketTotal multiplies price by yards", () => {
        const basket = [{ fabric: { price: 45 }, yards: 2 }, { fabric: { price: 30 }, yards: 1 }];
        expect(basketTotal(basket)).toBe(120);
    });

    test("3. basketTotal of an empty basket is 0", () => {
        expect(basketTotal([])).toBe(0);
    });

    test("4. filterFabric ignores capital letters", () => {
        const list = [{ name: "Kente" }, { name: "Ankara" }];
        expect(filterFabric(list, "ANKA").map((f) => f.name)).toEqual(["Ankara"]);
    });

    test("5. filterFabric ignores extra spaces around the text", () => {
        const list = [{ name: "Kente" }, { name: "Ankara" }];
        expect(filterFabric(list, "  kent ").map((f) => f.name)).toEqual(["Kente"]);
    });

    test("6. filterFabric with empty text keeps everything", () => {
        const list = [{ name: "Kente" }, { name: "Ankara" }];
        expect(filterFabric(list, "")).toHaveLength(2);
    });
});
