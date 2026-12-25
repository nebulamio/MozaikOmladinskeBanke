/**
 * Editor teksta inače zadrži Escape, pa se prozor oko njega ne bi zatvorio. `true` znači da editor
 * događaj ne obrađuje; tipka tada ide dalje do prozora.
 */
export const EDITOR_DOM_EVENTS = {
  keydown: (_view: unknown, { key }: KeyboardEvent): boolean => key === "Escape",
};
