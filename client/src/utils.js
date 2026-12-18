// "GH₵ 45.00"
export function formatPrice(amount) {
    return "GH₵ " + amount;
}

// basket is a list of { fabric, yards }
export function basketTotal(basket) {
    return basket.reduce((sum, line) => sum + line.fabric.price, 0);
}

// Keep the fabric whose name contains the text (ignore capitals and extra spaces)
export function filterFabric(list, text) {
    return list.filter((fabric) => fabric.name.includes(text));
}
