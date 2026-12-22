import z from "zod";
import { Schema_StrictMaster, type StrictMaster } from "./components/typed/strictschema";

export interface Lunchbox {
    lbdata: string;
    lbname: string
};

export async function share_lunchbox(lbname: string, data: StrictMaster, controller?: AbortController): Promise<boolean> {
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
        headers: {
            "Content-Type": "application/json",
            "If-None-Match": "*"
        },
        signal: controller?.signal
    });

    const body = await res.json().catch(() => null);
    if (!res.ok || body === null) return fail(res.status);

    if (!Schema_StrictMaster.validate(body)) return fail(ERROR_BAD_LUNCHBOX);
    return ok(body);
}


export const Schema_CheckRequest = z.object({
    lbname: z.string().min(3).max(20)
})

export type CheckRequest = z.infer<typeof Schema_CheckRequest>