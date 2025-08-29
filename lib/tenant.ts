const RESERVED = new Set(["admin","api","signin","signup","healthz","all"]);

export function validateSlug(slug: string) {
  if (!/^[a-z0-9-]{2,32}$/.test(slug)) throw new Error("INVALID_SLUG");
  if (RESERVED.has(slug)) throw new Error("RESERVED_SLUG");
  return slug;
}
