# 校园生活圈微信小程序 (Campus App)

## 📌 项目简介
“校园生活圈”是一款专为高校学生打造的综合性微信小程序，旨在为学生提供一个便捷、高效的校园生活互助平台。通过该小程序，学生可以轻松实现二手物品交易、餐饮外卖点单、代取快递跑腿等多种校园生活高频需求。

## ✨ 核心功能
*   **🏠 首页 (Home)**: 聚合各类生活服务入口，展示校园内最新动态和推荐内容。
*   **🛍️ 二手闲置 (Idle)**:
    *   浏览校园内发布的各类二手物品和闲置资源。
    *   一键发布自己的闲置物品 (`idle-publish`)。
*   **🍔 餐饮外卖 (Meal)**:
    *   浏览校园周边及食堂美食，在线点餐。
    *   商家订单管理 (`merchant-orders`)。
    *   购物车、点餐与订单确认结算 (`order`, `order-confirm`)。
*   **📦 跑腿代取 (Pickup)**:
    *   发布代取快递、校园跑腿等互助需求 (`pickup-publish`)。
    *   接单赚取赏金，同学间互帮互助 (`pickup`)。
*   **👤 个人中心 (Profile)**:
    *   快捷登录与授权 (`login`)。
    *   管理个人信息、查看我发布的帖子、订单记录和跑腿任务。

## 🛠️ 技术栈
*   **前端**: 微信小程序原生开发 (WXML, WXSS, JavaScript, JSON)。
*   **后端/服务**: 微信云开发 (Cloud Functions)，无需自建服务器即可实现完整的后端逻辑。

## 📁 主要目录结构
```text
├── miniprogram/             # 小程序主体代码目录
│   ├── app.js               # 小程序入口逻辑
│   ├── app.json             # 小程序全局配置
│   ├── app.wxss             # 小程序全局样式
│   ├── cloudfunctions/      # 云函数目录
│   └── pages/               # 页面核心模块
│       ├── home/            # 首页
│       ├── idle/            # 二手闲置相关
│       ├── meal-publish/    # 餐饮外卖相关
│       ├── pickup/          # 跑腿代取相关
│       ├── order/           # 订单处理
│       ├── login/           # 登录页面
│       └── profile/         # 个人中心
├── project.config.json      # 开发者工具项目配置
└── README.md                # 项目说明文档
```

## 🚀 快速开始
1.  下载并安装最新的 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。
2.  克隆本项目到本地：
    ```bash
    git clone git@github.com:joey08121112-web/---.git
    ```
3.  在微信开发者工具中选择“导入项目”，目录选择本项目的根目录。
4.  打开 `project.config.json` 文件，将 `appid` 修改为您自己的微信小程序 AppID。
5.  点击开发者工具上的“云开发”按钮，开通云环境，并在 `app.js` 中配置您的云环境 ID。
6.  右键点击 `cloudfunctions` 目录下的云函数，选择“上传并部署”。
7.  点击编译，即可在开发者工具中预览效果。
