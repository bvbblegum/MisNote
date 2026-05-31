# MisNote — 错题收集与管理 App

拍照录入错题，AI 分析错因，艾宾浩斯复习提醒，让每一道错题都变成进步的阶梯。

[![Download](https://img.shields.io/badge/下载-APK-blue?style=for-the-badge&logo=android)](https://github.com/bvbblegum/MisNote/releases/download/v1.0.0/app-release.apk)

## 功能

- **拍照录入**：拍摄题目照片，自动用本地 ML Kit 识别中文文字
- **AI 错题分析**：接入 DeepSeek / Claude / OpenAI，生成解题思路、错因分析和知识点梳理
- **数学公式渲染**：KaTeX 引擎正确显示 LaTeX 数学公式
- **艾宾浩斯复习**：根据遗忘曲线自动计算复习日期，打卡跟踪
- **四科分类**：英语、数学、政治、专业课，按科目分组管理
- **图片存储**：题目和解法分开拍照，支持全屏查看
- **编辑与追问**：可修改错题信息，可向 AI 继续追问
- **统计概览**：各科分布、复习进度、待复习数量一目了然

## 技术栈

| 层 | 技术 |
|---|------|
| 框架 | Expo SDK 56 + Expo Router |
| UI | React Native 0.79 + TypeScript |
| 数据库 | expo-sqlite（本地离线） |
| 状态 | React hooks + Context |
| AI 分析 | DeepSeek / Claude / OpenAI API |
| 公式渲染 | KaTeX + react-native-webview |
| OCR | Google ML Kit（本地离线，中文识别） |
| 打包 | Android APK (arm64-v8a) |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 构建 Android APK
cd android
./gradlew assembleRelease
```

APK 输出路径：`android/app/build/outputs/apk/release/app-release.apk`

## 项目结构

```
src/
├── app/                # 页面（Expo Router 文件路由）
│   ├── (tabs)/         # 底部 Tab 页（首页、录入、统计）
│   ├── problem/        # 错题详情页
│   └── settings.tsx    # AI 设置
├── components/         # 可复用 UI 组件
├── services/           # 业务逻辑（AI、OCR、问题管理）
├── database/           # SQLite 数据访问层
├── hooks/              # 自定义 Hooks
└── constants/          # 主题常量
```

## 环境要求

- Node.js 18+
- Java JDK 17（构建 Android）
- Android SDK Platform 36
- Android Studio（模拟器 + SDK 管理）

## 许可证

MIT
