// Harbor save slots in localStorage, wrapped so a blocked or full storage
// never stops the ferry: the game simply sails on without a save.
const SAVE_KEY = "last-ferry-bell-save-v1";

function saveHarborState(s) {
  try {
    const data = {
      flags: s.flags,
      inventory: s.inventory,
      memory: s.memory,
      wrenX: s.wren.x,
      wrenY: s.wren.y,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

function loadHarborState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || !data.flags) return null;
    return data;
  } catch (e) {
    return null;
  }
}

function resetHarborSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) { /* nothing to clear is fine */ }
}

function applyLoadedState(s, data) {
  if (!data) return false;
  s.flags = Object.assign(freshFlags(), data.flags);
  s.inventory = Array.isArray(data.inventory) ? data.inventory.filter((id) => ITEMS[id]) : [];
  s.memory = Array.isArray(data.memory) ? data.memory : [];
  if (typeof data.wrenX === "number") s.wren.x = data.wrenX;
  if (typeof data.wrenY === "number") s.wren.y = data.wrenY;
  return true;
}
