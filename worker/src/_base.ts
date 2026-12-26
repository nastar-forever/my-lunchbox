export interface Env {
    DB: D1Database;
    GENERAL_LIMITER: RateLimit;

    ORIGIN: string;
    CDN_URL: string;
    CDN_API_KEY: string;
}