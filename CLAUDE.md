# 错题收集App — 项目指引

## 项目简介
基于 Expo SDK 56 的跨平台错题收集应用。拍照录入错题+解法，按科目分组管理，本地 SQLite 存储。

## 技术栈
Expo SDK 56 | Expo Router | TypeScript | SQLite | react-native-reanimated

## 关键文档

| 文档 | 路径 | 说明 |
|------|------|------|
| 功能需求 | [`docs/requirements.md`](docs/requirements.md) | 用户故事、核心功能清单 |
| 技术规格 | [`docs/tech-spec.md`](docs/tech-spec.md) | 架构分层、依赖清单、数据库 Schema |
| 设计规范 | [`docs/design-spec.md`](docs/design-spec.md) | 色彩系统、字体层级、间距、组件规范 |
| 执行计划 | [`docs/execution-plan.md`](docs/execution-plan.md) | 10 步渐进开发，每步验收标准 |

## 开发日志

| 文件 | 说明 |
|------|------|
| [`dev-log/completed.md`](dev-log/completed.md) | 已完成事项记录 |
| [`dev-log/todo.md`](dev-log/todo.md) | 待办事项（按优先级） |

## 工作约定

1. **严格执行 Step 顺序**：按 `docs/execution-plan.md` 中的 10 步顺序开发，每步完成并验证后再进入下一步
2. **每次修改后更新 dev-log**：完成后在 `completed.md` 记录，在 `todo.md` 勾选
3. **提交粒度**：每完成一个 Step 提交一次 git commit
4. **编码规范**：
   - 复用现有组件（`ThemedText`, `ThemedView`, `Collapsible`），不重复造轮子
   - 新组件放 `src/components/`，一个文件一个组件
   - 数据库操作放 `src/database/`，不跨层调用
   - 使用 TypeScript 严格模式，不写 `any`
   - 图片不存数据库，只存文件路径
5. **参考文档**：编码前查阅 [Expo SDK 56 文档](https://docs.expo.dev/versions/v56.0.0/)

## 科目（4门）

| id | 名称 | 主题色 |
|----|------|--------|
| `english` | 英语 | `#4A90D9` |
| `math` | 数学 | `#E85D75` |
| `politics` | 政治 | `#F39C12` |
| `major` | 专业课 | `#52B788` |

## 启动命令

```bash
npx expo start        # 开发服务器
npx expo start --android  # Android
npx expo start --ios      # iOS (需 macOS)
npx expo start --web      # Web
```

## 项目结构

```
MyApp/
├── CLAUDE.md              ← 本文件
├── docs/                  ← 项目文档
├── dev-log/               ← 开发日志
├── src/
│   ├── app/               ← Expo Router 页面
│   ├── components/        ← 可复用 UI 组件
│   ├── hooks/             ← 自定义 Hooks
│   ├── services/          ← 业务逻辑
│   ├── database/          ← SQLite 数据访问
│   └── constants/         ← 主题常量
├── assets/                ← 图片/图标资源
└── .agents/skills/        ← Expo 技能文件
```
