import {z} from "zod";
import { Schema_StrictMaster, type StrictMaster } from "./components/typed/strictschema";

export const TIMEOUT_MS = 5000;

export const Schema_LunchboxData = z.object({
    master: Schema_StrictMaster,
    author: z.string().min(3).max(20),
    title: z.string().min(3).max(50)
})

export type LunchboxData = z.infer<typeof Schema_LunchboxData>;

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

export const ERROR_BAD_LUNCHBOX = 11429;
export const ERROR_TIMEOUT = 408;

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
            return fail(ERROR_TIMEOUT);
        }

        throw err;
    }

    const body = await res.json().catch(() => null);
    if (!res.ok || body === null) return fail(res.status);

    const parsed = Schema_LunchboxData.safeParse(body);
    if (!parsed.success) return fail(ERROR_BAD_LUNCHBOX);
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