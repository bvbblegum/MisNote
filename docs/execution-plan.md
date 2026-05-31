# 分步执行计划

> 每步独立可验证，完成后在 `dev-log/completed.md` 中记录。

## Step 0: 项目初始化 ✅
- [x] 创建 `docs/` 和 `dev-log/` 目录
- [x] 编写需求文档、技术规格、设计规范、执行计划
- [x] 编写开发日志模板
- [x] 更新 `CLAUDE.md` 项目指引
- **验收**: 文档齐全，`CLAUDE.md` 指向正确

---

## Step 1: 安装依赖
- [ ] 安装 `expo-sqlite` `expo-image-picker` `expo-file-system` `expo-crypto`
- **验收**: 所有包出现在 `package.json` dependencies 中

## Step 2: 数据库初始化
- [ ] `src/database/index.ts` — 打开数据库、建表、插入默认科目
- [ ] `src/database/subjects.ts` — 查询全部科目函数
- **验收**: 启动 app，数据库文件创建，科目表有 4 条记录

## Step 3: 错题 CRUD
- [ ] `src/database/problems.ts` — create / getAll / getById / update / delete / search
- **验收**: 代码中调用 CRUD 函数，能写入和查询数据

## Step 4: Hooks 层
- [ ] `src/hooks/use-subjects.ts`
- [ ] `src/hooks/use-problems.ts`
- **验收**: 组件中调用 hooks 能获取数据

## Step 5: 基础 UI 组件
- [ ] `empty-state.tsx` `difficulty-stars.tsx` `search-input.tsx` `filter-bar.tsx` `subject-section.tsx` `problem-card.tsx`
- **验收**: 组件渲染正确，交互正常

## Step 6: Tab 重构
- [ ] 更新 native/web tab 为 3 个 Tab
- [ ] 创建占位页面，删除 explore.tsx
- **验收**: 3 个 Tab 正常切换

## Step 7: 错题本主页
- [ ] 搜索 + 筛选 + 分组列表
- **验收**: 空状态显示，有数据时分组正确

## Step 8: 录入页面
- [ ] 拍照 + 表单 + 保存
- [ ] `services/problem-service.ts`
- **验收**: 拍照→保存→回首页看到新数据

## Step 9: 详情页 + 统计页
- [ ] `problem/[id].tsx` 详情 + 编辑 + 删除
- [ ] `profile.tsx` 统计 + 科目管理
- **验收**: 全流程走通

## Step 10: 润色 + 测试
- [ ] 暗黑模式验证
- [ ] 边界情况处理
- [ ] 更新 dev-log
- **验收**: 无崩溃，体验流畅
