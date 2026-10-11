export const config = { runtime: "edge" };

export default async function handler(request) {
  const url = new URL(request.url);
  const secret = process.env.PATH_SECRET;
  if (!secret || url.searchParams.get("k") !== secret) {
    return new Response("not found", { status: 404 });
  }
  const p = url.searchParams.get("p") || "";
  if (!/^\/(file\/)?bot[^/]+\/.+/.test(p)) {
    return new Response("not found", { status: 404 });
  }
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const headers = {};
  const ct = request.headers.get("content-type");
  if (ct) headers["content-type"] = ct;
  const r = await fetch("https://api.telegram.org" + p, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    duplex: "half",
  });
  return new Response(r.body, {
    status: r.status,
    headers: { "content-type": r.headers.get("content-type") || "application/json" },
  });
}
