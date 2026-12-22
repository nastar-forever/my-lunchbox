import z from "zod";
import { Env } from "./_base";
import { Schema_Master } from "./typed/compartment";
import { blindregist_lunchbox_data, get_lunchbox_data, is_lunchbox_exists } from "./typed/db";

export const Schema_CheckRequest = z.object({
    lbname: z.string().min(3).max(20)
})

export type CheckRequest = z.infer<typeof Schema_CheckRequest>


function resp(data: any, status = 200, headers: Record<string, string> = {}) {
    const cors = {
        "Access-Control-Allow-Origin": "https://nastar-forever.github.io",
        "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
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

                try {
                    await blindregist_lunchbox_data(env, lbname, body);
                } catch (err) {
                    if (String(err).includes("UNIQUE constraint failed")) return resp({}, 409);
                    return resp({}, 500);
                }
                return resp({}, 200);

            }


            if (request.method === "GET") {
                const data = await get_lunchbox_data(env, lbname);

                if (!data) return resp({}, 404);
                return resp(data, 200);
            }
        }

        if (url.pathname === "/check" && request.method === "POST") {
            const body = await read_body(request);
            const parsed = Schema_CheckRequest.safeParse(body);

            if (!parsed.success) return resp({}, 400);
            const exists = is_lunchbox_exists(env, parsed.data.lbname);

            return resp(exists, 200);
        }

        return resp({}, 404);
    }
}