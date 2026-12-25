import z from "zod";
import { Env } from "./_base";
import { blindregist_lunchbox_data, get_lunchbox_data, is_lunchbox_exists, Schema_LunchboxData } from "./typed/db";

export const Schema_CheckRequest = z.object({
    lbname: z.string().min(3).max(20)
})

export const Schema_UploadRequest = Schema_LunchboxData;

export type CheckRequest = z.infer<typeof Schema_CheckRequest>

function get_cors(request: Request, env: Env) {
    console.log(env.ORIGIN);

    const cors: Record<string, string> = {
        "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
        "Vary": "Origin"
    };

    if (request.headers.get("Origin") === env.ORIGIN) {
        cors["Access-Control-Allow-Origin"] = env.ORIGIN;
    }
    
    return cors;
}

function resp(data: any, status = 200, headers: Record<string, string> = {}) {
    console.log(JSON.stringify(headers), status)

    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json",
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
        const cors = get_cors(request, env);

        if (request.method === "OPTIONS") {
            return new Response(null, {status: 204, headers: cors});
        }
        
        const { success } = await env.GENERAL_LIMITER.limit({key: ip});
        if (!success) return resp({}, 429, {...cors, "Retry-After": "60"});


        const segments = url.pathname.match(/^\/(lunchbox|check)\/([^\/]+)$/);
        if (!segments) return resp({}, 404, cors);

        const [, dest, lbname] = segments;
        if (!/^[a-z0-9_]{3,20}$/i.test(lbname)) return resp({}, 400, cors);
        
        
        if (dest === "lunchbox" && lbname) {
            
            if (request.method === "PUT") {
                const body = await read_body(request);

                // veritify
                const parsed = Schema_UploadRequest.safeParse(body);
                if (!parsed.success) return resp({}, 400, cors);
                const data = parsed.data;

                try {
                    await blindregist_lunchbox_data(
                        env,
                        lbname,
                        data.master,
                        data.title, // Zod already handles the length
                        data.author
                    );
                } catch (err) {
                    if (String(err).includes("UNIQUE constraint failed")) return resp({}, 409, cors);
                    return resp({}, 500, cors);
                }

                return resp({}, 200, cors);
            }


            if (request.method === "GET") {
                const data = await get_lunchbox_data(env, lbname);

                if (!data) return resp({}, 404, cors);
                return resp(data, 200, cors);
            }
        }

        if (dest === "check" && request.method === "GET") {
            const exists = await is_lunchbox_exists(env, lbname);
            const res = resp({exists: exists}, 200, cors);
            return res;
        }

        return resp({}, 404, cors);
    }
}