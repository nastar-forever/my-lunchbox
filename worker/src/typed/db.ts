import z from "zod";
import { Env } from "../_base";
import { Master, Schema_Master } from "./compartment";

export async function is_lunchbox_exists(env: Env, lunchbox: string): Promise<boolean> {
    const result = await env.DB
    .prepare("SELECT EXISTS (SELECT 1 FROM lunchboxes WHERE lbname = ?) AS found")
    .bind(lunchbox)
    .first<{found: 0|1}>()

    return Boolean(result?.found);
}


export const Schema_LunchboxData = z.object({
    master: Schema_Master,
    author: z.string().min(3).max(20),
    title: z.string().min(0).max(50)
})

export type LunchboxData = z.infer<typeof Schema_LunchboxData>;

export async function get_lunchbox_data(env: Env, lunchbox: string): Promise<LunchboxData|null> {
    const data = await env.DB
    .prepare("SELECT lbdata, title, author FROM lunchboxes WHERE lbname = ?")
    .bind(lunchbox)
    .first<{
        lbdata: string,
        title: string,
        author: string
    }>();
    if (!data) return null;

    const parsed = Schema_LunchboxData.safeParse({
        title: data.title,
        author: data.author,
        master: JSON.parse(data.lbdata ?? "{}")
    });

    if (!parsed.success) return null;
    return parsed.data;
}


export async function blindregist_lunchbox_data(
    env: Env,
    lbname: string,
    data: Master,
    title: string = "Untitled Lunchbox",
    author: string = "unknown",
): Promise<boolean> {
    console.log(title, author);
    await env.DB
    .prepare(
        `INSERT INTO lunchboxes (lbname, lbdata, title, author)
        VALUES (?1, ?2, ?3, ?4)`
    )
    .bind(lbname, JSON.stringify(data), title, author)
    .run();
    return true
}