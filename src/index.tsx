import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";

import App from "./App";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
                <Route path="/" element={<App.Mainpage />} />
                <Route path="/lunchbox/:name" element={<App.Viewer />} />
            </Routes>
        </BrowserRouter>
    </StrictMode>
)