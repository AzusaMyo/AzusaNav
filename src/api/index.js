import fetchJsonp from "fetch-jsonp";

const fetchWithTimeout = async (url, timeoutMs = 6000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { cache: "no-store", signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

/**
 * 获取地理位置信息（基于 IP）
 * 依次尝试 geojs.io -> freeipapi.com (v1) -> ipwho.is，均免费、HTTPS、支持 CORS、无需 Key
 * 统一返回: { latitude, longitude, city, country, success }
 */
export const getLocation = async () => {
  const providers = [
    {
      name: "geojs.io",
      url: "https://get.geojs.io/v1/ip/geo.json",
      parse: (d) =>
        d && d.latitude != null && d.longitude != null
          ? {
              success: true,
              latitude: Number(d.latitude),
              longitude: Number(d.longitude),
              city: d.city || d.region || "",
              country: d.country || "",
            }
          : null,
    },
    {
      name: "freeipapi.com",
      url: "https://free.freeipapi.com/api/v1/json",
      parse: (d) =>
        d && d.latitude != null && d.longitude != null
          ? {
              success: true,
              latitude: Number(d.latitude),
              longitude: Number(d.longitude),
              city: d.cityName || d.regionName || "",
              country: d.countryName || "",
            }
          : null,
    },
    {
      name: "ipwho.is",
      url: "https://ipwho.is/",
      parse: (d) =>
        d && d.success !== false && d.latitude != null && d.longitude != null
          ? {
              success: true,
              latitude: Number(d.latitude),
              longitude: Number(d.longitude),
              city: d.city || d.region || "",
              country: d.country || "",
            }
          : null,
    },
  ];

  for (const provider of providers) {
    try {
      const res = await fetchWithTimeout(provider.url);
      if (!res.ok) continue;
      const data = await res.json();
      const parsed = provider.parse(data);
      if (parsed && !Number.isNaN(parsed.latitude) && !Number.isNaN(parsed.longitude)) {
        return parsed;
      }
    } catch (e) {
      console.warn(`${provider.name} 定位失败，尝试备用源：`, e);
    }
  }

  throw new Error("无法解析地理位置数据");
};

/**
 * 获取天气（基于经纬度）
 * 使用 Open-Meteo，免费、HTTPS、支持 CORS、无需 Key
 * https://open-meteo.com/en/docs
 */
export const getWeatherByLatLon = async (latitude, longitude) => {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set(
    "current",
    "temperature_2m,weather_code,wind_speed_10m,wind_direction_10m",
  );
  url.searchParams.set("timezone", "auto");
  const res = await fetchWithTimeout(url.toString(), 8000);
  if (!res.ok) throw new Error(`open-meteo HTTP ${res.status}`);
  return res.json();
};

/**
 * 将 Open-Meteo 的 WMO 天气代码转为中文描述
 * https://open-meteo.com/en/docs#weathervariables
 */
export const weatherCodeToText = (code) => {
  const map = {
    0: "晴",
    1: "晴间多云",
    2: "多云",
    3: "阴",
    45: "雾",
    48: "雾凇",
    51: "毛毛雨",
    53: "毛毛雨",
    55: "毛毛雨",
    56: "冻毛毛雨",
    57: "冻毛毛雨",
    61: "小雨",
    63: "中雨",
    65: "大雨",
    66: "冻雨",
    67: "冻雨",
    71: "小雪",
    73: "中雪",
    75: "大雪",
    77: "冰粒",
    80: "阵雨",
    81: "阵雨",
    82: "强阵雨",
    85: "阵雪",
    86: "强阵雪",
    95: "雷雨",
    96: "雷雨伴冰雹",
    99: "雷雨伴冰雹",
  };
  return map[code] ?? "未知";
};

// 角度 → 8 方位中文
export const degreeToWindDir = (deg) => {
  const dirs = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
};

// km/h → 蒲福风级
export const kmhToBeaufort = (kmh) => {
  const breakpoints = [1, 5, 11, 19, 28, 38, 49, 61, 74, 88, 102, 117];
  for (let i = 0; i < breakpoints.length; i++) {
    if (kmh < breakpoints[i]) return i;
  }
  return 12;
};

const BAIDU_SUGGEST_ENGINES = new Set([
  "baidu",
  "sogou",
  "search-360",
  "weibo",
  "bilibili",
  "zhihu",
  "jingdong",
  "taobao",
]);

/**
 * 获取搜索建议（跟随当前搜索引擎，避免将 Google/Bing 搜索词发给百度）
 * @param {String} keyWord - 搜索关键字
 * @param {String} engine - 当前搜索引擎 key
 */
export const getSearchSuggestions = async (keyWord, engine = "google") => {
  try {
    const encodedKeyword = encodeURIComponent(keyWord);
    // Bing / DuckDuckGo 走 Bing 建议
    if (engine === "bing" || engine === "duckduckgo") {
      const response = await fetchJsonp(
        `https://api.bing.com/qsonhs.aspx?type=cb&q=${encodedKeyword}`,
        { jsonpCallback: "cb", timeout: 4000 },
      );
      const data = await response.json();
      const results = data?.AS?.Results ?? [];
      return results
        .flatMap((group) => group?.Suggests ?? [])
        .map((item) => item?.Txt)
        .filter(Boolean);
    }
    // 中文站点/国内引擎走百度建议
    if (BAIDU_SUGGEST_ENGINES.has(engine)) {
      const response = await fetchJsonp(
        `https://suggestion.baidu.com/su?wd=${encodedKeyword}`,
        { jsonpCallback: "cb", timeout: 4000 },
      );
      const data = await response.json();
      return Array.isArray(data?.s) ? data.s : [];
    }
    // Google / GitHub / Yandex / 自定义走 Google 建议
    const response = await fetchJsonp(
      `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodedKeyword}`,
      { jsonpCallback: "callback", timeout: 4000 },
    );
    const data = await response.json();
    return Array.isArray(data?.[1]) ? data[1] : [];
  } catch (error) {
    console.warn("获取搜索建议失败：", error);
    return [];
  }
};

/**
 * 获取一张随机樱花壁纸
 * 使用本地已验证可用的 Unsplash 直链池，并根据视口宽度自动适配分辨率
 *
 * @returns {Promise<string>} 一个图片 URL
 */
export const getRandomSakuraWallpaper = async (excludeUrl = "") => {
  try {
    const pool = (await import("@/assets/sakuraWallpapers.json")).default;
    if (Array.isArray(pool) && pool.length) {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const normalized = pool.map((u) => (isMobile ? u.replace("w=1920", "w=1080") : u));
      const candidates = normalized.filter((u) => u !== excludeUrl);
      const list = candidates.length ? candidates : normalized;
      return list[Math.floor(Math.random() * list.length)];
    }
  } catch (e) {
    console.error("本地樱花壁纸池加载失败：", e);
  }
  return "";
};
