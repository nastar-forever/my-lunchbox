import z from "zod";
import { Env } from "./_base";
import { blindregist_lunchbox_data, get_lunchbox_data, is_lunchbox_exists, Schema_LunchboxData } from "./typed/db";

const Schema_CheckRequest = z.object({
    lbname: z.string().min(3).max(20)
})

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_IMAGE_FILETYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];


const Schema_LunchboxUploadRequest = Schema_LunchboxData;
const Schema_CDNUploadResponse = z.object({
    id: z.string(),
    filename: z.string(),
    size: z.number(),
    url: z.string(),
    created_at: z.string()
});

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
        
        
        if (url.pathname === "/upload/image" && request.method === "POST") {
            const type = request.headers.get("Content-Type") ?? "";

            if (!ACCEPTED_IMAGE_FILETYPES.includes(type)) return resp({message: "Unsupported file type"}, 415, cors);

            const form = await request.formData();
            const file = form.get("file");

            if (!file || typeof file === "string") return resp({message: "Missing file"}, 400, cors);
            if (file.size > MAX_IMAGE_SIZE) return resp({message: "File too large"}, 413, cors);

            const cdn_res = await fetch(env.CDN_URL, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${env.CDN_API_KEY}`
                    },

                    body: form
                }
            );

            if (!cdn_res.ok) return resp({message: "CDN Error"}, cdn_res.status, cors);
            const cdn_json = await cdn_res.json().catch(() => null);
            const cdn_body = Schema_CDNUploadResponse.safeParse(cdn_json);

            if (!cdn_body.success) return resp({message: "CDN Error"}, 500, cors);
            console.log("YEHAHAHAHA")
            return resp({
                success: true,
                url: cdn_body.data.url
            }, 200, cors);
        }


        if (dest === "lunchbox" && lbname) {
            
            if (request.method === "PUT") {
                const body = await read_body(request);

                // veritify
                const parsed = Schema_LunchboxUploadRequest.safeParse(body);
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