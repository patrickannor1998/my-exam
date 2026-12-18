/** @jest-environment jsdom */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../client/src/App";

const seed = [
    { _id: "f1", name: "Kente", price: 45, status: "local", inStock: true },
    { _id: "f2", name: "Ankara", price: 30, status: "local", inStock: true },
    { _id: "f3", name: "Wax", price: 80, status: "imported", inStock: false },
].map((f) => Object.freeze(f));
Object.freeze(seed);

function makeApi(opts = {}) {
    return {
        getFabric: jest.fn(() => (opts.failGet ? Promise.reject(new Error("network down")) : Promise.resolve(seed))),
        addFabric: jest.fn(async (data) => ({ _id: "f9", status: "local", inStock: true, ...data })),
        removeFabric: jest.fn(async () => null),
    };
}
const card = (name) => screen.getByText(name).closest("li");
const addButton = (name) => within(card(name)).getByRole("button", { name: "Add to basket" });
async function loaded(api = makeApi()) {
    render(<App api={api} />);
    await screen.findByText("Kente");
    return api;
}

describe("Client: the React app", () => {
    test("1. shows Loading... and then the fabric", async () => {
        render(<App api={makeApi()} />);
        expect(screen.getByText(/loading/i)).toBeInTheDocument();
        expect(await screen.findByText("Kente")).toBeInTheDocument();
        expect(screen.getByText("Wax")).toBeInTheDocument();
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    test("2. if loading fails, an error message is shown", async () => {
        render(<App api={makeApi({ failGet: true })} />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Could not load fabrics");
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    test("3. prices are shown with the cedi sign and 2 decimals", async () => {
        await loaded();
        expect(within(card("Kente")).getByText("GH₵ 45.00")).toBeInTheDocument();
    });

    test("4. a sold-out fabric shows a Sold out badge and its button is disabled", async () => {
        await loaded();
        expect(within(card("Wax")).getByText("Sold out")).toBeInTheDocument();
        expect(addButton("Wax")).toBeDisabled();
        expect(addButton("Kente")).toBeEnabled();
    });

    test("5. clicking Add to basket puts the fabric in the basket (once per click)", async () => {
        const user = userEvent.setup();
        await loaded();
        expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
        await user.click(addButton("Kente"));
        expect(screen.getByText("Kente x 1 yd")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 45.00")).toBeInTheDocument();
    });

    test("6. adding the same fabric again makes it 2 yd on ONE line", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Kente"));
        await user.click(addButton("Kente"));
        expect(screen.getAllByText(/Kente x/)).toHaveLength(1);
        expect(screen.getByText("Kente x 2 yd")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 90.00")).toBeInTheDocument();
    });

    test("7. the total adds up different fabric", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Kente"));
        await user.click(addButton("Ankara"));
        expect(screen.getByText("Total: GH₵ 75.00")).toBeInTheDocument();
    });

    test("8. Clear basket empties the basket and the total", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Kente"));
        await user.click(screen.getByRole("button", { name: "Clear basket" }));
        expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 0.00")).toBeInTheDocument();
    });

    test("9. the search box filters the fabric (any capitals, extra spaces)", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.type(screen.getByLabelText("Search fabrics"), "  ANKA ");
        expect(screen.getByText("Ankara")).toBeInTheDocument();
        expect(screen.queryByText("Kente")).not.toBeInTheDocument();
    });

    test("10. a search with no match shows a friendly message", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.type(screen.getByLabelText("Search fabrics"), "zzzzzz");
        expect(screen.getByText("No fabrics match your search.")).toBeInTheDocument();
    });

    test("11. adding a fabric sends the trimmed name and a numeric price, shows it, and clears the form", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.type(screen.getByLabelText("Fabric name"), "  Batik  ");
        await user.type(screen.getByLabelText("Price"), "38");
        await user.click(screen.getByRole("button", { name: "Add fabric" }));
        expect(await screen.findByText("Batik")).toBeInTheDocument();
        expect(api.addFabric).toHaveBeenCalledWith({ name: "Batik", price: 38 });
        expect(screen.getByLabelText("Fabric name")).toHaveValue("");
    });

    test("12. an empty fabric name is never sent", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.type(screen.getByLabelText("Fabric name"), "   ");
        await user.click(screen.getByRole("button", { name: "Add fabric" }));
        expect(api.addFabric).not.toHaveBeenCalled();
    });

    test("13. deleting a fabric calls the API, removes the card and takes it out of the basket", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.click(addButton("Kente"));
        await user.click(screen.getByRole("button", { name: "Delete Kente" }));
        await waitFor(() => expect(screen.queryByText("Kente")).not.toBeInTheDocument());
        expect(api.removeFabric).toHaveBeenCalledWith("f1");
        expect(screen.queryByText(/Kente x/)).not.toBeInTheDocument();
    });

    test("14. Tailwind: a responsive grid (1, 2 on md, 3 on lg) of rounded, padded, shadowed cards", async () => {
        await loaded();
        const grid = card("Kente").parentElement;
        ["grid", "grid-cols-1", "md:grid-cols-2", "lg:grid-cols-3"].forEach((c) => expect(grid.classList.contains(c)).toBe(true));
        const classes = Array.from(card("Kente").classList);
        expect(classes.some((c) => c.startsWith("rounded"))).toBe(true);
        expect(classes.some((c) => c.startsWith("p-"))).toBe(true);
        expect(classes.some((c) => c.startsWith("shadow"))).toBe(true);
    });
});
