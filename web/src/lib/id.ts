let counter = 0;

/** Unique enough for rows on one device. Works on plain http, unlike crypto.randomUUID. */
export function createId(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 7)}`;
}
