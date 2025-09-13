import Cookies from "js-cookie";

const BASE_URL = "https://ridehub-production.up.railway.app/api/";

export async function apiFetch(endpoint, options = {}) {
    const token = Cookies.get("token");

    const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: options.method || "GET",
        headers: {
            "Content-Type": "application/json",
            ...(token && {Authorization: `Bearer ${token}`}),
            ...options.headers,
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
    });

    // Token süresi dolmuşsa otomatik çıkış yap
    if (res.status === 401) {
        Cookies.remove("token");
        redirect("/login");
        return;
    }

    if(!res.ok) {
        let message = "API hatası dost, bi kontrol ediver :(";
        try {
            const errData = await res.json();
            message = errData.message || message;
        } catch {}
        throw new Error(message);
    }

    return res.json();
}