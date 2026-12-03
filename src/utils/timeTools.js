import LunarCalendar from "lunar-calendar";

let cachedLunarKey = "";
let cachedLunarData = null;

const getCachedLunar = (year, month, day) => {
  const key = `${year}-${month}-${day}`;
  if (key === cachedLunarKey && cachedLunarData) {
    return cachedLunarData;
  }
  const lunar = LunarCalendar.solarToLunar(year, month, day);
  cachedLunarKey = key;
  cachedLunarData = {
    data: lunar,
    year: lunar.lunarYear,
    month: lunar.lunarMonthName,
    day: lunar.lunarDayName,
    GanZhiYear: lunar.GanZhiYear,
    GanZhiMonth: lunar.GanZhiMonth,
    GanZhiDay: lunar.GanZhiDay,
    text: lunar.lunarMonthName + lunar.lunarDayName,
  };
  return cachedLunarData;
};

/**
 * 获取当前时间
 * @returns {Object} 时间对象
 */
export const getCurrentTime = (ShowZero = true, Use12Hour = false, needLunar = false) => {
  try {
    const time = new Date();
    const formatTime = (value) => (value < 10 ? "0" + value : value);
    const format12Hour = (hour) => (hour % 12 === 0 ? 12 : hour % 12);
    const getAmPm = (hour) => (hour >= 12 ? "PM" : "AM");

    const year = time.getFullYear();
    const month = time.getMonth() + 1;
    const rawDay = time.getDate();
    const day = formatTime(rawDay);

    const rawHour = time.getHours();
    let hour = Use12Hour ? format12Hour(rawHour) : rawHour;
    if (ShowZero) {
      hour = formatTime(hour);
    }
    const amPm = Use12Hour ? getAmPm(rawHour) : "";

    const minute = formatTime(time.getMinutes());
    const second = formatTime(time.getSeconds());
    const weekdayArr = ["日", "一", "二", "三", "四", "五", "六"];
    const weekday = "周" + weekdayArr[time.getDay()];

    const currentTime = {
      year,
      month,
      day,
      hour,
      minute,
      second,
      weekday,
      amPm,
      lunar: needLunar ? getCachedLunar(year, month, rawDay) : null,
    };
    return currentTime;
  } catch (error) {
    console.error("时间获取出错：" + error);
    return {};
  }
};

/**
 * 根据实时时间返回不同的问候语
 * @returns {string} 问候语
 */
export const getGreeting = () => {
  const currentHour = new Date().getHours();
  if (currentHour >= 6 && currentHour < 9) return "早上好";
  if (currentHour >= 9 && currentHour < 12) return "上午好";
  if (currentHour >= 12 && currentHour < 18) return "下午好";
  if (currentHour >= 18 && currentHour < 20) return "傍晚好";
  if (currentHour >= 20 && currentHour < 24) return "晚上好";
  if (currentHour >= 4 && currentHour < 6) return "凌晨好";
  return "夜深了";
};
