# OboTeaching 用户端 UniApp

对接 `obo_teacing` 后端（默认 `http://localhost:3010`）的**家长端**小程序与 App 客户端。

## 前置条件

1. 在 `D:\uniapp\obo_teacing` 启动后端：

```bash
docker compose up -d
```

2. 确认 API 可访问：`http://localhost:3010`

## 安装与运行

```bash
npm install
npm run dev:h5          # H5 浏览器调试（端口 5180）
npm run dev:mp-weixin   # 微信小程序
npm run build:app       # 打包 App
```

## 配置

编辑 `src/config.js`：

- `USE_MOCK`: `false` 使用真实后端（默认）
- `API_BASE_URL`: 后端地址，生产环境改为实际域名

## 主要功能

**家长端：** 验证码/密码登录、附近找老师、试听预约、购课、约课管理、钱包提现、地址管理、通知

## API 文档

见 `D:\uniapp\obo_teacing\docs\API文档_用户端.md`

## 说明

- 聊天功能后端尚未实现，当前为本地缓存 + 客服模拟回复
- 微信小程序需在 `src/manifest.json` 填写 `appid`，并配置合法域名
