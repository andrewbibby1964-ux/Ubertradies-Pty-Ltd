import * as Linking from "expo-linking";
import { router } from "expo-router";
import { MARKETPLACE_PATHS } from "@/lib/config";

export function pathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const parsed = Linking.parse(url);
  const path = parsed.path ? `/${parsed.path.replace(/^\//, "")}` : "/";
  return path === "/--" ? "/" : path;
}

export function routeForIncomingPath(path: string): { pathname: "/browse" | "/(tabs)/readiness" | "/(tabs)" | "/(tabs)/find" | "/(tabs)/account" | "/(tabs)/more"; params?: { path: string } } {
  if (path.startsWith("/readiness")) return { pathname: "/(tabs)/readiness" };
  if (path === "/" || path === "") return { pathname: "/(tabs)" };
  if (path.startsWith("/tradies") || (path.startsWith("/jobs") && !path.startsWith("/jobs/new"))) {
    return { pathname: "/browse", params: { path } };
  }
  if (path.startsWith("/jobs/new") || path.startsWith("/post-job")) {
    return { pathname: "/browse", params: { path: MARKETPLACE_PATHS.postJob } };
  }
  if (path.startsWith("/tradie") || path.startsWith("/dashboard") || path.startsWith("/login") || path.startsWith("/register")) {
    return { pathname: "/browse", params: { path } };
  }
  if (path.startsWith("/faq") || path.startsWith("/contact") || path.startsWith("/privacy") || path.startsWith("/terms")) {
    return { pathname: "/browse", params: { path } };
  }
  return { pathname: "/browse", params: { path } };
}

export function openIncomingUrl(url: string | null): void {
  const path = pathFromUrl(url);
  if (!path) return;
  const route = routeForIncomingPath(path);
  if (route.params) {
    router.push({ pathname: route.pathname, params: route.params });
    return;
  }
  router.push(route.pathname);
}
