import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    return (
        <li className="card">
            <h3>{fabric.name}</h3>
            <p>{formatPrice(fabric.price)}</p>
            <span>{fabric.status}</span>
            {/* TODO: if the fabric is not in stock, show a "Sold out" badge */}
            <div>
                <button onClick={onAdd(fabric)}>Add to basket</button>
                {/* TODO: the Add button must be disabled when the fabric is not in stock */}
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
    // TODO: add state for loading and for an error message

    useEffect(() => {
        async function load() {
            try {
                const data = await api.getFabric();
                setFabric(data);
            } catch (err) {
                // nothing happens when it fails
            }
        }
        load();
    }, [api]);

    function addToBasket(item) {
        basket.push({ fabric: item, yards: 1 });
        setBasket(basket);
    }

    async function addFabric(event) {
        event.preventDefault();
        const created = await api.addFabric({ name: name, price: price });
        setFabric([created, ...fabric]);
        // TODO: ignore empty names, trim the name, send the price as a Number, clear the inputs
    }

    async function deleteFabric(item) {
        await api.removeFabric(item._id);
        // TODO: remove the fabric from the list AND from the basket
    }

    const visible = filterFabric(fabric, search);

    return (
        <div>
            <h1>Kumasi Fabric Market</h1>

            <form onSubmit={addFabric}>
                <label htmlFor="fabric-name">Fabric name</label>
                <input id="fabric-name" value={name} onChange={(e) => setName(e.target.value)} />
                <label htmlFor="fabric-price">Price</label>
                <input id="fabric-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                <button type="submit">Add fabric</button>
            </form>

            <div>
                <label htmlFor="search">Search fabrics</label>
                <input id="search" onChange={(e) => setSearch(e.target.value)} />
            </div>

            {/* TODO: show the error message, the "Loading..." text, and "No fabrics match your search." */}
            <ul id="fabric">
                {visible.map((item) => (
                    <FabricCard fabric={item} onAdd={addToBasket} onDelete={deleteFabric} />
                ))}
            </ul>

            <section id="basket">
                <h2>Your basket</h2>
                <ul>
                    {basket.map((line) => (
                        <li>{line.fabric.name} x {line.yards} yd</li>
                    ))}
                </ul>
                <p>Total: {formatPrice(basketTotal(basket))}</p>
                {/* TODO: "Your basket is empty." when there is nothing in it, and a "Clear basket" button */}
            </section>
        </div>
    );
}
