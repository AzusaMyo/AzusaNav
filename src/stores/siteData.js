import { defineStore } from "pinia";
import defaultShortCut from "@/assets/defaultShortCut";

const HTTP_URL_RE = /^https?:\/\//i;

const useSiteDataStore = defineStore("siteData", {
  state: () => {
    return {
      // 捷径数据
      shortcutData: defaultShortCut,
    };
  },
  actions: {
    setShortcutData(value) {
      this.shortcutData = value;
    },
    // 校验并恢复捷径数据
    recoverShortcutData(list) {
      if (!Array.isArray(list)) return false;
      const sanitized = [];
      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const name = typeof item.name === "string" ? item.name.trim().slice(0, 32) : "";
        const rawUrl = typeof item.url === "string" ? item.url.trim() : "";
        if (!name || !rawUrl) continue;
        // 仅允许 http(s) 或无协议域名，拦截 javascript: 等危险协议
        if (/^[a-z][a-z0-9+.-]*:/i.test(rawUrl) && !HTTP_URL_RE.test(rawUrl)) continue;
        sanitized.push({
          id: sanitized.length,
          name,
          url: rawUrl,
        });
      }
      this.shortcutData = sanitized;
      return true;
    },
  },
  // 开启数据持久化
  persist: {
    key: "siteData",
    storage: window.localStorage,
  },
});

export default useSiteDataStore;
