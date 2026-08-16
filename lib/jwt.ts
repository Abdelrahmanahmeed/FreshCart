export function getUserIdFromToken(token: string): string | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;

    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "="
    );

    const json =
      typeof window === "undefined"
        ? Buffer.from(padded, "base64").toString("utf-8")
        : decodeURIComponent(
            Array.from(atob(padded))
              .map(
                (char) =>
                  `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`
              )
              .join("")
          );

    const payload = JSON.parse(json) as { id?: string; _id?: string };
    return payload.id || payload._id || null;
  } catch {
    return null;
  }
}
