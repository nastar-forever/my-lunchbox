import { Env } from "./_base";


function resp(data: any, status = 200, headers: Record<string, string> = {}) {
    const cors = {
        "Access-Control-Allow-Origin": "https://nastar-forever.github.io/my-lunchbox",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    }

    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json",
            ...cors,
            ...headers
        }
    })
}


export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
        const { success } = await env.GENERAL_LIMITER.limit({key: ip});

        if (!success) {
            return resp({}, 429, {
                "Retry-After": "60"
            });
        }

        return resp({}, 200);
    }
}