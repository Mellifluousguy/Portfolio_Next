const ALLOWED_IDS = new Set([
  "1qsul6T22EbF1Jrtiz8YIw1P4SCnb6Wbr", // Can You Hear The Music (Oppenheimer)
  "1kzuVwOZPeszkyZV9QURp7HDR5Uea_fDm", // Experience - Ludovico Einaudi
  "1LYXgteRaQ7RgiDS0-Xk98V1Qn6cbejNz", // A Place Among The Stars (Interstellar)
  "1q5dUccVVicSKo0Alp5waCmCBvZPt2aKW", // A Moment Apart - ODESZA
]);

export async function GET(request, { params }) {
  const { id } = await params;
  if (!ALLOWED_IDS.has(id)) {
    return new Response("Not found", { status: 404 });
  }

  const driveUrl = `https://drive.google.com/uc?export=download&id=${id}`;
  const range = request.headers.get("range");
  const upstreamHeaders = {};
  if (range) upstreamHeaders.Range = range;

  const upstream = await fetch(driveUrl, {
    headers: upstreamHeaders,
    redirect: "follow",
  });

  if (!upstream.ok && upstream.status !== 206) {
    return new Response("Failed to fetch audio", { status: upstream.status });
  }

  const headers = new Headers();
  headers.set("Content-Type", "audio/mpeg");
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=86400, s-maxage=86400");

  const contentLength = upstream.headers.get("content-length");
  if (contentLength) headers.set("Content-Length", contentLength);

  const contentRange = upstream.headers.get("content-range");
  if (contentRange) headers.set("Content-Range", contentRange);

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}
