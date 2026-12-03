<template>
  <!-- 天气时钟 -->
  <div
    :class="[
      'weather-time',
      status.siteStatus,
      status.mainBoxBig && status.siteStatus !== 'normal' && status.siteStatus !== 'focus'
        ? 'hidden'
        : null,
      set.showLunar ? 'lunar' : null,
      set.timeStyle,
    ]"
    @click.stop
  >
    <div
      class="time"
      @click.stop="
        status.setSiteStatus(
          status.siteStatus !== 'normal' && status.siteStatus !== 'focus' ? 'normal' : 'box',
        )
      "
    >
      <span class="hour">{{ timeData.hour ?? "00" }}</span>
      <span class="separator" :key="set.showSeconds">:</span>
      <span class="minute">{{ timeData.minute ?? "00" }}</span>
      <Transition name="fade" mode="out-in">
        <span v-if="set.showSeconds" class="second">
          <span class="separator">:</span>
          <span class="second-num">{{ timeData.second ?? "00" }}</span>
        </span>
      </Transition>
      <template v-if="set.use12HourFormat">
        <span class="amPm">{{ timeData.amPm ?? "am" }}</span>
      </template>
    </div>
    <div v-if="set.showLunar" class="lunar">
      <span class="year">{{ timeData.lunar?.GanZhiYear }}</span>
      <span class="text">{{ timeData.lunar?.text }}</span>
    </div>
    <div class="date">
      <span class="month">{{ timeData.month ?? "0" }}</span>
      <span class="day">{{ timeData.day ?? "0" }}</span>
      <span class="weekday">{{ timeData.weekday ?? "星期八" }}</span>
    </div>
    <div v-if="set.showWeather" class="weather">
      <span class="status">{{ weatherData?.condition ?? "--" }}</span>
      <span class="temperature">{{ weatherData?.temp ?? "--" }} ℃</span>
      <span class="wind">{{ weatherData?.windDir ?? "--" }}</span>
      <span v-if="weatherData?.windLevel" class="wind-level"> {{ weatherData.windLevel }} 级 </span>
    </div>
  </div>
</template>

<script setup>
import { getCurrentTime } from "@/utils/timeTools";
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { statusStore, setStore } from "@/stores";
import {
  getLocation,
  getWeatherByLatLon,
  weatherCodeToText,
  degreeToWindDir,
  kmhToBeaufort,
} from "@/api";

const set = setStore();
const status = statusStore();

// 时间数据
const timeData = ref({});
const timeInterval = ref(null);

// 天气数据
const weatherData = ref(null);

// 更新时间
const updateTimeData = () => {
  timeData.value = getCurrentTime(set.showZeroTime, set.use12HourFormat, set.showLunar);
};

// 获取天气数据（失败静默处理，避免错误弹窗打断首页体验）
const getWeatherData = async () => {
  if (!set.showWeather) return;
  const currentTime = Date.now();
  let lastWeatherData = { data: {}, lastFetchTime: 0 };
  try {
    const cached = JSON.parse(localStorage.getItem("lastWeatherData"));
    if (cached && typeof cached === "object") {
      lastWeatherData = cached;
    }
  } catch (e) {
    console.warn("读取天气缓存失败：", e);
  }
  const timeDifference = currentTime - (lastWeatherData.lastFetchTime || 0);
  // 5 分钟内复用缓存
  if (timeDifference < 5 * 60 * 1000 && lastWeatherData.data?.condition) {
    weatherData.value = lastWeatherData.data;
    return;
  }
  try {
    const loc = await getLocation();
    if (!loc?.success || loc.latitude == null || loc.longitude == null) {
      return;
    }
    const weatherResult = await getWeatherByLatLon(loc.latitude, loc.longitude);
    const cur = weatherResult?.current;
    if (!cur) return;
    weatherData.value = {
      condition: weatherCodeToText(cur.weather_code),
      temp: Math.round(cur.temperature_2m),
      windDir: degreeToWindDir(cur.wind_direction_10m) + "风",
      windLevel: kmhToBeaufort(cur.wind_speed_10m),
    };
    localStorage.setItem(
      "lastWeatherData",
      JSON.stringify({ data: weatherData.value, lastFetchTime: currentTime }),
    );
  } catch (e) {
    console.warn("天气获取失败：", e);
  }
};

// 监听时间显示配置发生改变
watch(
  () => [set.showZeroTime, set.use12HourFormat, set.showLunar],
  () => {
    updateTimeData();
  },
);

// 监听天气开关
watch(
  () => set.showWeather,
  (val) => {
    if (val && !weatherData.value) {
      getWeatherData();
    }
  },
);

onMounted(() => {
  updateTimeData();
  timeInterval.value = setInterval(updateTimeData, 1000);
  if (set.showWeather) {
    getWeatherData();
  }
});

onBeforeUnmount(() => {
  clearInterval(timeInterval.value);
});
</script>

<style lang="scss" scoped>
.weather-time {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
  transform: translateY(-140px);
  color: var(--hero-text-color);
  animation: fade-time-in 0.6s cubic-bezier(0.21, 0.78, 0.36, 1);
  transition:
    transform 0.3s,
    opacity 0.5s,
    margin-bottom 0.3s;
  z-index: 1;
  .time {
    cursor: pointer;
    font-size: 3.1rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    margin: 6px 0px;
    text-shadow: var(--hero-text-shadow);
    transition: transform 0.3s;
    .separator {
      opacity: 0.92;
      font-size: 2.8rem;
      display: inline-block;
      margin: 0 5px;
      transform: translateY(-4px);
      color: var(--hero-text-color);
      text-shadow:
        0 0 12px rgba(255, 143, 173, 0.9),
        var(--hero-text-shadow);
      animation: separator-breathe 0.9s infinite alternate;
    }
    .amPm {
      font-size: 1rem;
      opacity: 0.75;
      margin-left: 6px;
    }
    &:hover {
      transform: scale(1.06);
    }
    &:active {
      transform: scale(1);
    }
  }
  .date {
    font-size: 1.12rem;
    opacity: 0.92;
    margin: 4px 0px;
    text-shadow: var(--hero-text-shadow);
    .month {
      &::after {
        margin: 0 4px;
        content: "月";
      }
    }
    .day {
      &::after {
        margin: 0 8px 0 4px;
        content: "日";
      }
    }
  }
  .lunar {
    font-size: 0.9rem;
    opacity: 0.82;
    text-shadow: var(--hero-text-shadow);
    .year {
      &::after {
        margin-right: 4px;
        content: "年";
      }
    }
  }
  .weather {
    opacity: 0.88;
    font-size: 0.98rem;
    text-shadow: var(--hero-text-shadow);
    .temperature {
      margin: 0 6px;
    }
    .wind-level {
      margin-left: 6px;
    }
  }

  &.focus {
    transform: translateY(-180px);
    // transform: translateY(-24vh);
  }
  &.box,
  &.set {
    // transform: translateY(-220px);
    transform: translateY(-34vh);
    @media (max-width: 478px) {
      transform: translateY(-32vh);
    }
  }
  &.hidden {
    transform: translateY(-180px);
    // transform: translateY(-24vh);
    opacity: 0;
  }
  &.lunar {
    margin-bottom: 50px;
  }
  &.two {
    padding-bottom: 60px;
    .time {
      display: flex;
      flex-direction: column;
      align-items: center;
      span {
        line-height: normal;
      }
      .separator,
      .second {
        display: none;
      }
      .hour {
        &::after {
          content: "/";
          font-size: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 0;
          opacity: 0.4;
          transform: rotate(50deg);
          margin: 12px 0;
        }
      }
    }
  }
}
</style>
