import { defineStore } from "pinia";

const createDefaultState = () => ({
  // 主题类别：auto 跟随系统 / light 浅色 / dark 深色
  themeType: "light",
  // 壁纸类别
  // 0 本地 / 1 必应 / 2 随机风景 / 3 随机动漫 / 4 自定义 / 5 樱花渐变 / 6 随机樱花
  backgroundType: 6,
  backgroundCustom: "",
  // 固定的随机壁纸 URL（为空则每次随机）
  pinnedWallpaper: "",
  // 壁纸遮罩
  showBackgroundGray: true,
  // 壁纸模糊
  backgroundBlur: 0,
  // 首页展示常用捷径栏
  showHomeShortcuts: true,
  // 搜索引擎
  searchEngine: "google",
  lastSearchEngine: "google",
  customEngineUrl: "",
  // 搜索框收起
  smallInput: false,
  // 搜索框自动 focus
  autoFocus: false,
  // 搜索后搜索框自动失焦
  autoInputBlur: true,
  // 时间样式
  timeStyle: "one",
  // 显示农历
  showLunar: false,
  // 是否显秒
  showSeconds: false,
  // 是否显零
  showZeroTime: true,
  // 12 小时制
  use12HourFormat: false,
  // 天气显示
  showWeather: true,
  // 是否显示搜索建议
  showSuggestions: true,
  // 樱花飘落
  showSakura: true,
  // 樱花飘落密度 light / normal / heavy
  sakuraDensity: "normal",
  // 跳转方式
  // open 新标签页 / href 当前页面
  urlJumpType: "open",
});

const useSetDataStore = defineStore("setData", {
  state: createDefaultState,
  actions: {
    setSearchEngine(value, custom = false) {
      // 储存上次
      if (this.searchEngine !== "custom") {
        this.lastSearchEngine = this.searchEngine;
      }
      // 设置新引擎
      if (custom) {
        this.customEngineUrl = value;
        this.searchEngine = "custom";
        return;
      }
      this.searchEngine = value;
    },
    // 安全恢复设置数据（仅允许白名单内的已知字段且校验类型）
    recoverSiteData(data) {
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        return false;
      }
      try {
        const defaults = createDefaultState();
        let appliedCount = 0;
        for (const key of Object.keys(defaults)) {
          if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
          const item = data[key];
          if (typeof item === typeof defaults[key]) {
            this[key] = item;
            appliedCount++;
          }
        }
        return appliedCount > 0;
      } catch (error) {
        console.error("站点数据恢复时处理失败：", error);
        return false;
      }
    },
  },
  // 开启数据持久化
  persist: {
    key: "setData",
    storage: window.localStorage,
  },
});

export default useSetDataStore;
