export interface Env {
    DB: D1Database;
    GENERAL_LIMITER: RateLimit;

    ORIGIN: string;
}