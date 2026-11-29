import type { APIRoute } from "astro";
import { site } from "../data/site";

// The IndexNow key file, /<key>.txt, which proves to Bing and the other IndexNow engines that `bun run indexnow` is ours
export const getStaticPaths = () => (site.indexNowKey ? [{ params: { indexNowKey: site.indexNowKey } }] : []);

export const GET: APIRoute = () => new Response(site.indexNowKey);
