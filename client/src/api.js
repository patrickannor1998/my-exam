// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);
        return response.json();
    }

    return {
        getFabric: () => request("/api/fabrics"),
        addFabric: (data) =>
            request("/api/fabrics", {
                method: "POST",
                body: JSON.stringify(data),
            }),
        removeFabric: (id) => request("/api/fabrics/" + id, { method: "DELETE" }),
    };
}
