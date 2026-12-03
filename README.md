# AzusaNav

一个樱花主题的简约浏览器起始页。

- 在线访问：[https://nav.azusa.uk/](https://nav.azusa.uk/)

## 功能特性

- 樱花飘落装饰（支持轻盈 / 适中 / 纷飞三档密度，自动遵循系统减少动态效果设置）
- 浅色 / 深色 / 跟随系统主题切换
- 实时时钟、农历与天气显示（基于 Open-Meteo，无需 API Key）
- 多搜索引擎切换与自定义搜索引擎，搜索建议跟随当前搜索引擎
- 快捷方式管理，支持 Netscape 书签 HTML 导入与导出
- 多种壁纸偏好（随机樱花、本地壁纸、每日必应、随机风景、随机动漫、樱花渐变、自定义壁纸），切换即时生效
- 完整配置与捷径的一键 JSON 备份与恢复
- 全局键盘快捷键与移动端适配、PWA 离线支持

## 配置

可在根目录的 `.env` 文件中调整站点标题、欢迎词、搜索框提示、版权链接及 ICP 备案号。

## 本地开发与构建

需要 Node.js >= 16 与 pnpm：

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产包
pnpm build
```

构建产物生成在 `dist/` 目录，可直接部署至 Cloudflare Pages、Vercel 或任意静态托管服务。

## 技术栈

- [Vue 3](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [Pinia](https://pinia.vuejs.org/)
- [Naive UI](https://www.naiveui.com/)

## 开源协议与鸣谢

本项目基于 [imsyy/SNav](https://github.com/imsyy/SNav) 二次开发，遵循原项目的 [GNU General Public License v3.0](LICENSE) 开源协议，保留原作者版权声明。

部分交互与样式灵感参考自 [青柠起始页](https://limestart.cn/)。
