// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);

        if (!response.ok) {
            // The error answer might not be JSON (for example, when the host itself is down)
            const data = await response.json().catch(() => null);
            throw new Error(data?.error || "Request failed");
        }

        // 204 means "done, nothing to send back", so there is no body to read
        if (response.status === 204) return null;
        return response.json();
    }

    return {
        getFabric: () => request("/api/fabrics"),
        addFabric: (data) =>
            request("/api/fabrics", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }),
        removeFabric: (id) => request("/api/fabrics/" + id, { method: "DELETE" }),
    };
}
