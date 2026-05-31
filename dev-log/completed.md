# 已完成事项

## 2026-05-26

### v1.0 初始开发
- 项目初始化：`npx create-expo-app MyApp` (Expo SDK 56)
- 安装 Expo skills (`npx skills add expo/skills`)
- 完成项目规划
- Step 0-10：完整实现错题收集 App（数据库/CRUD/UI组件/导航/录入/详情/统计）

### v1.1 环境搭建
- 配置 Android SDK + JDK 17 + JDK 21 + Gradle 8.14.3
- 修复 Gradle/JDK 兼容性问题（IBM_SEMERU）
- 使用腾讯云 Gradle 镜像加速下载
- `npx expo run:android` 构建成功，App 已在模拟器上运行
- 发布 APK 构建成功 (`android/app/build/outputs/apk/release/app-release.apk`)
- 新增 DeepSeek API 支持（AI 分析设置可选 Claude/OpenAI/DeepSeek）
- 修复相机权限：`app.json` 添加 `expo-image-picker` 插件配置
- OCR 服务改进：失败时正确抛出异常，不再静默返回错误字符串
- AI 分析改进：60 秒超时、`max_tokens` 增至 4096、默认模型统一为 DeepSeek
- AI 测试连接修复：Claude 改用 POST 请求正确验证 API Key
- OCR 修复：ML Kit 指定 ChineseTextRecognizerOptions 识别中文
- OCR 增强：新增 MiMo 视觉引擎选项（通过 OpenRouter 调用 MiMo-V2.5）
- 设置页新增 OCR 引擎选择（ML Kit 免费 / MiMo AI）→ 后移除，恢复简洁
- AI 分析增强：图片题目自动 OCR 后再分析
- LaTeX 公式渲染：引入 KaTeX + WebView，数学公式正确显示
- AI 追问聊天：分析结果下方可继续追问 AI，支持多轮对话

### v1.1 修复与增强

#### Step 1: 修复导航跳转
- 根因：`NativeTabs` 直接作为根布局，无 Stack 包裹，`router.push` 无法推入非 Tab 页面
- 修复：新增 `(tabs)/` 路由组，根 `_layout.tsx` 改为 Stack 导航器包裹 tabs + `/problem/[id]`

#### Step 2: 修复表单重置
- 根因：`router.back()` 后组件状态保留在内存，切回录入页时旧状态仍在
- 修复：保存成功后调用 `resetForm()` 清空所有字段 + 弹窗提示 "保存成功"，用户可继续录入

#### Step 3: 文本题目输入
- DB 新增 `problem_text TEXT` 列
- 录入页新增 「题目文本（选填）」多行输入框
- 详情页显示文本内容
- `problem-service.ts` 传递 `problem_text`

#### Step 4 + 5: 艾宾浩斯复习系统
- DB 新增 `review_count`, `next_review_date`, `last_review_date` 列
- 间隔规则：1→1d, 2→2d, 3→4d, 4→7d, 5→15d, 6+→30d
- `markReviewed(id)` — 复习打卡，自动计算下次复习日期
- `getDueProblemsCount()` — 查询今日待复习数量
- 主页：顶部 「今日待复习：N 题」 横幅，点击筛选到期错题
- 详情页：「标记已复习」按钮，显示复习次数 + 上次/下次复习日期
- 统计页：「今日待复习」+「累计复习」统计卡片
- 全部 TypeScript 编译通过
