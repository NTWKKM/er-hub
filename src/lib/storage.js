// localStorage that never throws (private mode, quota, disabled storage).
export const store = {
  get(k) { try { return window.localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  remove(k) { try { window.localStorage.removeItem(k); } catch { /* storage unavailable */ } },
};

export const session = {
  get(k) { try { return window.sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { window.sessionStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};
