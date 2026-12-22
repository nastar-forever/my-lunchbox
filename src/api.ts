import z, { boolean } from "zod";
import { Schema_StrictMaster, type StrictMaster } from "./components/typed/strictschema";

export interface Lunchbox {
    lbdata: string;
    lbname: string
};

export async function upload_lunchbox(lbname: string, data: StrictMaster, controller?: AbortController): Promise<boolean> {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/lunchbox/${lbname}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        signal: controller?.signal,
        body: JSON.stringify(data)
    });

    return res.ok;
}

export const ERROR_BAD_LUNCHBOX = 11429;

export type FetchedLunchbox = {
    success: true;
    lbdata: StrictMaster;
} | {
    success: false;
    code: number;
};

export async function fetch_lunchbox(lbname: string, controller?: AbortController): Promise<FetchedLunchbox> {
    const fail = (code: number) => ({success: false, code} as const);
    const ok = (lbdata: StrictMaster) => ({success: true, lbdata} as const);
    
    const res = await fetch(`${import.meta.env.VITE_API_URL}/lunchbox/${lbname}`, {
        method: "GET",
        signal: controller?.signal
    });

    const body = await res.json().catch(() => null);
    if (!res.ok || body === null) return fail(res.status);

    if (!Schema_StrictMaster.validate(body)) return fail(ERROR_BAD_LUNCHBOX);
    return ok(body);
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
    const res = await fetch(`${import.meta.env.VITE_API_URL}/check/${lbname}`);

    switch (res.status) {
        case 200:
            const body = await res.json().catch(() => null);
            if (body === null || !Schema_CheckRequestResp.validate(body)) {
                return {
                    success: false,
                    accepted: false,
                    errmsg: "Corrupted server response"
                }
            }

            return {
                success: true,
                accepted: body.exists,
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