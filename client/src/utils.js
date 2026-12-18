// "GH₵ 45.00"
export function formatPrice(amount) {
    return "GH₵ " + Number(amount).toFixed(2);
}

// basket is a list of { fabric, yards }
export function basketTotal(basket) {
    return basket.reduce((sum, line) => sum + line.fabric.price * line.yards, 0);
}

// Keep the fabric whose name contains the text (ignore capitals and extra spaces)
export function filterFabric(list, text) {
    const wanted = text.trim().toLowerCase();
    return list.filter((fabric) => fabric.name.toLowerCase().includes(wanted));
}
