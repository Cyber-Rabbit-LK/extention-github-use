(() => {
  const FIELD_CONFIG = {
    "#email": { file: "data/email.json", label: "Email" },
    "#password": { file: "data/password.json", label: "Password" },
    "#login": { file: "data/login.json", label: "Username" }
  };
  const available = new Map();
  const loading = new Map();
  const pending = new Map();
  const current = new Map();

  createActions();

  document.addEventListener("click", async (event) => {
    const selector = Object.keys(FIELD_CONFIG).find((item) => event.target.closest(item));
    if (!selector) return;
    const input = event.target.closest(selector);

    try {
      const value = await takeNextValue(selector);
      if (value === undefined) {
        showNotice(`${FIELD_CONFIG[selector].label}: list එක ඉවරයි`, true);
        return;
      }
      setNativeInputValue(input, value);
      current.set(selector, value);
      if (!pending.has(selector)) pending.set(selector, []);
      pending.get(selector).push(value);
      try { await navigator.clipboard.writeText(value); } catch { /* Field fill still succeeded. */ }
      showNotice(`${FIELD_CONFIG[selector].label}: ${value}`, false);
      updateActionState();
    } catch (error) {
      showNotice(error.message, true);
    }
  }, true);

  async function takeNextValue(selector) {
    await loadAvailable(selector);
    return available.get(selector).shift();
  }

  async function loadAvailable(selector) {
    if (available.has(selector)) return;
    if (loading.has(selector)) return loading.get(selector);

    const promise = (async () => {
      const response = await fetch(chrome.runtime.getURL(FIELD_CONFIG[selector].file));
      if (!response.ok) throw new Error(`Could not read ${FIELD_CONFIG[selector].file}`);
      const json = await response.json();
      const values = Array.isArray(json) ? json : json.values;
      if (!Array.isArray(values)) throw new Error("JSON must be an array or contain a values array");

      const key = storageKey(selector);
      const saved = await chrome.storage.local.get(key);
      const permanentlyUsed = new Set(Array.isArray(saved[key]) ? saved[key] : []);
      available.set(selector, values.map(String).filter((value) => !permanentlyUsed.has(value)));
    })().finally(() => loading.delete(selector));

    loading.set(selector, promise);
    return promise;
  }

  async function commitPending() {
    const selectors = [...pending.keys()].filter((selector) => pending.get(selector).length);
    if (!selectors.length) {
      showNotice("Done කරන්න pending values නැහැ", true);
      return;
    }

    for (const selector of selectors) {
      const key = storageKey(selector);
      const saved = await chrome.storage.local.get(key);
      const used = new Set(Array.isArray(saved[key]) ? saved[key] : []);
      pending.get(selector).forEach((value) => used.add(value));
      await chrome.storage.local.set({ [key]: [...used] });
    }

    pending.clear();
    updateActionState();
    showNotice("Used values permanently removed", false);
  }

  function saveCurrentToText() {
    if (!current.size) {
      showNotice("Save කරන්න values තෝරාගෙන නැහැ", true);
      return;
    }

    const email = current.get("#email") || "github-signup";
    const lines = [
      `Email: ${current.get("#email") || ""}`,
      `Password: ${current.get("#password") || ""}`,
      `Username: ${current.get("#login") || ""}`
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeFileName(email)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice(`${link.download} saved`, false);
  }

  function createActions() {
    const actions = document.createElement("div");
    actions.id = "gh-value-actions";
    actions.innerHTML = `
      <button id="gh-value-done" type="button">Done</button>
      <button id="gh-value-save" type="button">Save</button>
    `;
    document.documentElement.appendChild(actions);
    actions.querySelector("#gh-value-done").addEventListener("click", commitPending);
    actions.querySelector("#gh-value-save").addEventListener("click", saveCurrentToText);
    updateActionState();
  }

  function updateActionState() {
    const done = document.getElementById("gh-value-done");
    if (done) done.classList.toggle("has-pending", [...pending.values()].some((items) => items.length));
  }

  function setNativeInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(input, value);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function storageKey(selector) { return `githubSignupPermanentlyUsed:${selector}`; }

  function safeFileName(value) {
    return String(value).replace(/[<>:"/\\|?*\x00-\x1F]/g, "_").replace(/[. ]+$/g, "").slice(0, 120) || "github-signup";
  }

  function showNotice(message, isError) {
    document.getElementById("gh-value-notice")?.remove();
    const notice = document.createElement("div");
    notice.id = "gh-value-notice";
    notice.classList.toggle("is-error", isError);
    notice.textContent = message;
    document.body.appendChild(notice);
    requestAnimationFrame(() => notice.classList.add("is-visible"));
    setTimeout(() => {
      notice.classList.remove("is-visible");
      setTimeout(() => notice.remove(), 200);
    }, 2200);
  }
})();
