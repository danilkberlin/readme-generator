let counter = 0;

/** Short, URL/file-name safe id. Unique within a session, random across sessions. */
export function createId(prefix = 'b'): string {
  counter = (counter + 1) % 1296;
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}${rand}${counter.toString(36)}`;
}
