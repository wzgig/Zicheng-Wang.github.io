import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { site as siteConfig } from "../data/site";
const escapeXml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
export const GET: APIRoute = async () => {
  const siteUrl = new URL(siteConfig.url);
  const posts = (await getCollection("blog", ({data}) => !data.draft)).sort((a,b)=>b.data.pubDate.valueOf()-a.data.pubDate.valueOf());
  const items = posts.map((post) => {
    const link = new URL(`blog/${post.id}/`, siteUrl).href;
    return `<item><title>${escapeXml(post.data.title)}</title><description>${escapeXml(post.data.description)}</description><link>${link}</link><guid>${link}</guid><pubDate>${post.data.pubDate.toUTCString()}</pubDate></item>`;
  }).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Personal Digital Hub</title><link>${siteUrl.href}</link><description>Latest writing</description>${items}</channel></rss>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
