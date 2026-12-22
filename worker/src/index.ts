import { Env } from "./_base";
import { Master, Schema_Master } from "./typed/compartment";
import { blindregist_lunchbox_data, get_lunchbox_data } from "./typed/db";


function resp(data: any, status = 200, headers: Record<string, string> = {}) {
    const cors = {
        "Access-Control-Allow-Origin": "https://nastar-forever.github.io/my-lunchbox",
        "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, If-None-Match"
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


async function read_body(req: Request): Promise<Record<string, unknown>> {
    const body: unknown = await req.json().catch(() => null);
    return (
        typeof body === "object" && body !== null
        ? (body as Record<string, unknown>)
        : {}
    )
}


export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
        
        const { success } = await env.GENERAL_LIMITER.limit({key: ip});
        if (!success) return resp({}, 429, {"Retry-After": "60"});


        const lbname = url.pathname.match(/^\/lunchbox\/([^\/]+)$/)?.[1];
        if (lbname) {
            if (!/^[a-z0-9_]{3,20}$/i.test(lbname)) return resp({}, 400);


            if (request.method === "PUT") {
                const body = await read_body(request);

                // veritify
                const is_ok = Schema_Master.validate(body);
                if (!is_ok) return resp({}, 400);

                blindregist_lunchbox_data(env, lbname, body);
                return resp({}, 200);

            }


            if (request.method === "GET") {
                const data = await get_lunchbox_data(env, lbname);

                if (!data) return resp({}, 404);
                return resp(data, 200);
            }
        }

        return resp({}, 404);
    }
}