import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";

import App from "./App";
import SharedLunchbox from "./SharedLunchbox";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<App.Mainpage />} />
                <Route path="/:name" element={<SharedLunchbox />} />
            </Routes>
        </BrowserRouter>
    </StrictMode>
)