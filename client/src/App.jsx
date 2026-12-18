import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    return (
        <li className="rounded-lg bg-white p-4 shadow">
            <h3 className="text-lg font-semibold">{fabric.name}</h3>
            <p>{formatPrice(fabric.price)}</p>
            <span className="text-sm text-gray-600">{fabric.status}</span>
            {!fabric.inStock && (
                <span className="ml-2 rounded bg-red-100 px-2 py-1 text-sm text-red-800">Sold out</span>
            )}
            <div className="mt-4 flex justify-between">
                <button
                    className="rounded bg-emerald-700 px-3 py-1 text-white disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!fabric.inStock}
                    onClick={() => onAdd(fabric)}
                >
                    Add to basket
                </button>
                <button aria-label={"Delete " + fabric.name} onClick={() => onDelete(fabric)}>
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fabric, setFabric] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const data = await api.getFabric();
                setFabric(data);
            } catch (err) {
                setError("Could not load fabrics");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [api]);

    function addToBasket(item) {
        setBasket((current) => {
            const alreadyIn = current.some((line) => line.fabric._id === item._id);
            if (!alreadyIn) return [...current, { fabric: item, yards: 1 }];
            return current.map((line) =>
                line.fabric._id === item._id ? { ...line, yards: line.yards + 1 } : line
            );
        });
    }

    async function addFabric(event) {
        event.preventDefault();
        const cleanName = name.trim();
        if (!cleanName) return;

        try {
            const created = await api.addFabric({ name: cleanName, price: Number(price) });
            setFabric((current) => [created, ...current]);
            setName("");
            setPrice("");
            setError("");
        } catch (err) {
            setError("Could not add fabric: " + err.message);
        }
    }

    async function deleteFabric(item) {
        try {
            await api.removeFabric(item._id);
            setFabric((current) => current.filter((f) => f._id !== item._id));
            setBasket((current) => current.filter((line) => line.fabric._id !== item._id));
            setError("");
        } catch (err) {
            setError("Could not delete fabric: " + err.message);
        }
    }

    const visible = filterFabric(fabric, search);

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <h1 className="text-2xl font-bold">Kumasi Fabric Market</h1>

            <form onSubmit={addFabric} className="flex flex-wrap items-center gap-2">
                <label htmlFor="fabric-name">Fabric name</label>
                <input
                    id="fabric-name"
                    className="rounded border px-2 py-1"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <label htmlFor="fabric-price">Price</label>
                <input
                    id="fabric-price"
                    className="rounded border px-2 py-1"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                />
                <button type="submit" className="rounded bg-emerald-700 px-3 py-1 text-white">Add fabric</button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="search">Search fabrics</label>
                <input
                    id="search"
                    className="rounded border px-2 py-1"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {error && <p role="alert" className="rounded bg-red-100 p-3 text-red-800">{error}</p>}
            {loading && <p>Loading...</p>}
            {fabric.length > 0 && visible.length === 0 && <p>No fabrics match your search.</p>}

            <ul id="fabric" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visible.map((item) => (
                    <FabricCard key={item._id} fabric={item} onAdd={addToBasket} onDelete={deleteFabric} />
                ))}
            </ul>

            <section id="basket" className="space-y-2">
                <h2 className="text-xl font-bold">Your basket</h2>
                {basket.length === 0 && <p>Your basket is empty.</p>}
                <ul>
                    {basket.map((line) => (
                        <li key={line.fabric._id}>{line.fabric.name} x {line.yards} yd</li>
                    ))}
                </ul>
                <p className="font-semibold">Total: {formatPrice(basketTotal(basket))}</p>
                <button
                    className="rounded border px-3 py-1 disabled:opacity-50"
                    disabled={basket.length === 0}
                    onClick={() => setBasket([])}
                >
                    Clear basket
                </button>
            </section>
        </div>
    );
}
