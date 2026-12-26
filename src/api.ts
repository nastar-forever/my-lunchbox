import { z } from "zod";
import { Schema_StrictMaster, type StrictMaster } from "./components/typed/strictschema";

export const TIMEOUT_MS = 5000;
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10 MB
export const ACCEPTED_IMAGE_FILETYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml"
]

export const ERROR_TOO_BIG = 413;
export const ERROR_BAD_RESPONSE = 11429;
export const ERROR_TIMEOUT_ABORTED = 408;
export const ERROR_UNALLOWED_FILETYPE = 11400;

export const Schema_LunchboxData = z.object({
    master: Schema_StrictMaster,
    author: z.string().min(3).max(20),
    title: z.string().min(3).max(50)
})

export const Schema_ImgUpload = z.object({
    success: z.boolean(),
    url: z.string().max(1000).optional(),
    errcode: z.number().optional()
})

export type LunchboxData = z.infer<typeof Schema_LunchboxData>;
export type ImgUpload = z.infer<typeof Schema_ImgUpload>;


export async function upload_image(file: File, signal?: AbortSignal): Promise<ImgUpload> {
    const fail = (code: number) => ({success: false, errcode: code}) as const;
    if (!ACCEPTED_IMAGE_FILETYPES.includes(file.type)) return fail(ERROR_UNALLOWED_FILETYPE);
    if (file.size > MAX_IMAGE_SIZE) return fail(ERROR_TOO_BIG);

    try {
        const formdata = new FormData();
        formdata.append("file", file);
        
        const res = await fetch(`${import.meta.env.VITE_API_URL}/upload/image`, {
            method: "POST",
            body: formdata,
            signal
        });

        if (!res.ok) return fail(res.status);
        const body = await res.json().catch(() => null);
        console.log(body);
        if (body === null || !Schema_ImgUpload.validate(body)) return fail(ERROR_BAD_RESPONSE);

        return body;

    } catch (err) {
        if (err instanceof Error && ["AbortError", "TimeoutError"].includes(err.name)) {
            return {
                success: false,
                errcode: ERROR_TIMEOUT_ABORTED
            }
        }

        throw err;
    }
}


export async function upload_lunchbox(
    lbname: string, 
    data: StrictMaster,
    title: string,
    author: string,
    signal?: AbortSignal
): Promise<boolean> {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/lunchbox/${lbname}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        signal: signal,
        body: JSON.stringify({
            master: data,
            author: author,
            title: title
        } satisfies LunchboxData)
    });

    return res.ok;
}

export type FetchedLunchbox = {
    success: true;
    data: LunchboxData
} | {
    success: false;
    code: number;
};

export async function fetch_lunchbox(lbname: string, signal?: AbortSignal): Promise<FetchedLunchbox> {
    const fail = (code: number) => ({success: false, code} as const);
    const ok = (data: LunchboxData) => ({success: true, data} as const);
    let res: Response;

    try {
        res = await fetch(`${import.meta.env.VITE_API_URL}/lunchbox/${lbname}`, {
            method: "GET",
            signal: signal
        });

    } catch (err: any) {
        if (err instanceof Error && ["AbortError, TimeoutError"].includes(err.name)) {
            return fail(ERROR_TIMEOUT_ABORTED);
        }

        throw err;
    }

    const body = await res.json().catch(() => null);
    if (!res.ok || body === null) return fail(res.status);

    const parsed = Schema_LunchboxData.safeParse(body);
    if (!parsed.success) return fail(ERROR_BAD_RESPONSE);
    return ok(parsed.data);
}


export const Schema_CheckRequestResp = z.object({
    exists: z.boolean()
})

export type CheckRequestResp = z.infer<typeof Schema_CheckRequestResp>
export interface AvailabilityCheckRes {
    success: boolean;
    accepted: boolean;
    errmsg: string|null;
};


export async function check_validity(lbname: string): Promise<AvailabilityCheckRes> {
    let res: Response;

    try {
        res = await fetch(`${import.meta.env.VITE_API_URL}/check/${lbname}`, {signal: AbortSignal.timeout(TIMEOUT_MS)});
    } catch (err: any) {
        if (err instanceof Error && ["AbortError", "TimeoutError"].includes(err.name)) {
            return {
                success: false,
                accepted: false,
                errmsg: "Request aborted or passed timeout"
            }
        }

        return {
            success: false,
            accepted: false,
            errmsg: err instanceof Error ? err.message : null
        }
    }

    switch (res.status) {
        case 200:
            const body = await res.json().catch(() => null);
            if (body === null || !Schema_CheckRequestResp.validate(body)) {
                console.log(body);
                return {
                    success: false,
                    accepted: false,
                    errmsg: "Corrupted server response"
                }
            }

            return {
                success: true,
                accepted: !body.exists,
                errmsg: null
            }
        
        case 400:
            return {
                success: false,
                accepted: false,
                errmsg: "Invalid name"
            }
    }

    console.log(res.status);
    
    return {
        success: false,
        accepted: false,
        errmsg: "Server error"
    };
}