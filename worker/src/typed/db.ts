import { Env } from "../_base";
import { Master, Schema_Master } from "./compartment";

export interface Lunchbox {
    lbdata: string,
    lbname: string
};

export async function is_lunchbox_exists(env: Env, lunchbox: string): Promise<boolean> {
    const result = await env.DB
    .prepare("SELECT EXISTS (SELECT 1 FROM lunchboxes WHERE lbname = ?) AS found")
    .bind(lunchbox)
    .first<{found: 0|1}>()

    return Boolean(result?.found);
}


export async function get_lunchbox_data(env: Env, lunchbox: string): Promise<Master|null> {
    const lbdata = await env.DB
    .prepare("SELECT lbdata FROM lunchboxes WHERE lbname = ?")
    .bind(lunchbox)
    .first<{lbdata: string}>();

    const parsed = Schema_Master.safeParse(JSON.parse(lbdata?.lbdata ?? "{}"));
    if (!parsed.success) {return null};

    return parsed.data;
}


export async function blindregist_lunchbox_data(env: Env, lbname: string, data: Master): Promise<boolean> {
    await env.DB
    .prepare("INSERT INTO lunchboxes (lbname, lbdata) VALUES (?1, ?2)")
    .bind(lbname, JSON.stringify(data))
    .run();
    return true
}