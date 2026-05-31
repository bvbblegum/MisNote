# 技术规格说明

## 基础框架
- **Expo SDK 56** — 跨平台 React Native 框架
- **Expo Router** — 文件系统路由（file-based routing）
- **TypeScript** — 严格模式
- **React 19 + React Native 0.85**

## 依赖清单

| 包名 | 版本 | 用途 |
|------|------|------|
| `expo` | ~56.0.5 | 核心框架 |
| `expo-router` | ~56.2.7 | 导航路由 |
| `expo-sqlite` | 待安装 | 本地数据库 |
| `expo-image-picker` | 待安装 | 相机拍照 / 相册选图 |
| `expo-file-system` | 待安装 | 文件管理（图片存取） |
| `expo-crypto` | 待安装 | UUID 生成 |
| `expo-image` | ~56.0.9 | 高性能图片展示 |
| `react-native-reanimated` | 4.3.1 | 动画 |
| `react-native-gesture-handler` | ~2.31.1 | 手势处理 |

## 架构分层

```
src/
├── app/              → 页面层（Expo Router 路由）
├── components/       → UI 组件层（可复用组件）
├── hooks/            → 数据钩子层（连接 UI 和数据）
├── services/         → 业务逻辑层（流程编排）
├── database/         → 数据访问层（SQLite CRUD）
└── constants/        → 常量（主题色、字体、间距）
```

数据流方向：`database → hooks → components → app`
用户操作方向：`app → services → database`

## 数据库

- 使用 `expo-sqlite` 同步 API
- 图片不存入数据库，只存文件路径
- 图片存储路径：`documentDirectory/problems/{uuid}.jpg`
- 主键使用 UUID 字符串（便于未来云端同步时 ID 统一）

## 云端扩展预留
- `database/` 层定义接口，当前为 SQLite 实现
- 将来可新增 API 实现，通过 service 层切换
- UUID 主键与云端 ID 兼容
