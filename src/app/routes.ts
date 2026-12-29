export const routes = {
  dashboard: "/",
  catalog: "/courses",
  intro: "/intro",
  lesson: "/lessons/hsk1-greetings",
  profile: "/profile",
  card: "/card",
  dictionary: "/dictionary",
  rules: "/rules",
  kana: "/kana",
  hangul: "/hangul",
  accessibility: "/accessibility",
  reviews: "/reviews",
  content: "/content",
  users: "/users",
  media: "/media",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  verifyEmail: "/verify-email",
  resendVerification: "/resend-verification",
} as const

export type Screen = keyof typeof routes

export function resolveRoute(hash: string): Screen | "not-found" {
  const path =
    (hash.replace(/^#/, "").split("?")[0] || "/").replace(/\/$/, "") || "/"
  if (/^\/lessons\/[a-z0-9-]+$/.test(path)) return "lesson"
  if (/^\/card\/[a-f0-9]+$/.test(path)) return "card"
  return (
    (Object.keys(routes) as Screen[]).find(
      (screen) => routes[screen] === path,
    ) ?? "not-found"
  )
}
