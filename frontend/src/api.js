// Sends a request to the Express backend and returns its JSON reply.
// The saved token is attached automatically, so protected routes know who is signed in.
export const apiRequest = (path, method = "GET", body) => {
    const token = localStorage.getItem("token");
    const options = { method: method, headers: {} };

    if (token) {
        options.headers.Authorization = `Bearer ${token}`;
    }
    if (body !== undefined) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }

    return fetch(`/api${path}`, options).then((res) => res.json());
};
