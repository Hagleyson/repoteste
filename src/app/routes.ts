export const ROUTES = {
    HOME: "/",
    LOGIN: "/login",
    SIGN_UP: "/sign-up",
    FORGOT_PASSWORD: "/forgot-password",
    RESET_PASSWORD: "/reset-password",
    CHAT: "/chat",
    SUBSCRIPTIONS: "/subscriptions",
    PROFILE: "/profile",
    SETTINGS: "/settings",
    SUCCESS: "/success",
} as const;

export type Route = typeof ROUTES[keyof typeof ROUTES]; 