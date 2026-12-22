import { useEffect, useState } from "react";
import { useParams } from "react-router";
import type { StrictMaster } from "./components/typed/strictschema";
import { ERROR_BAD_LUNCHBOX, fetch_lunchbox } from "./api";
import App from "./App";

export default function SharedLunchbox() {

    const {name} = useParams<{name: string}>();
    const [lunchbox, set_lunchbox] = useState<StrictMaster|null>(null);
    const [error, set_error] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        set_lunchbox(null);
        set_error("");

        fetch_lunchbox(encodeURIComponent(name!))
        .then((res) => {
            if (!res.success) {
                throw new Error(
                    res.code === 404 ? "Lunchbox not found"
                    : res.code === ERROR_BAD_LUNCHBOX
                        ? "Lunchbox corrupted"
                        : "Server error"
                )
            }

            return res.lbdata;
        })
        .then(set_lunchbox)
        .catch((err: Error) => {
            if (err.name !== "AbortError") set_error(err.message);
        })
        // fetch(`${import.meta.env.VITE_API_URL}/lunchbox/${encodeURIComponent(name!)}`, {
        //     signal: controller.signal
        // })
        // .then((res) => {
        //     if (!res.ok) throw new Error(
        //         res.status === 404 ? "User not found" : "Server error"
        //     );
        //     return res.json() as Promise<StrictMaster>
        // })
        // .catch((err: Error) => {
        //     if (err.name !== "AbortError") set_error(err.message)
        // });

        return () => controller.abort();
    }, [name]);

    if (error) return <p>{error}</p>;
    if (!lunchbox) return<p>Loading...</p>
    return <App.Viewer root={lunchbox} />
}