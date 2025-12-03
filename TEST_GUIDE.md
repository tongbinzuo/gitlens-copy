# GitLens Pro 功能测试指南

本指南将帮助你测试修改后的 GitLens 扩展，验证 Pro 功能是否默认启用且不再检测订阅状态。

## 📋 前置要求

1. **Node.js** >= 22.12.0
2. **pnpm** >= 10.0.0
3. **VS Code** >= 1.95.0

## 🚀 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 构建项目

有两种方式：

**方式一：一次性构建**
```bash
pnpm run build
```

**方式二：监听模式（推荐用于开发）**
```bash
pnpm run watch
```

### 3. 运行和调试扩展

#### 方法 A：使用 VS Code 调试（推荐）

1. 在 VS Code 中打开项目
2. 按 `F5` 或点击左侧调试面板
3. 选择 **"Watch & Run"** 配置（会自动构建并启动）
4. 会打开一个新的 VS Code 窗口（Extension Development Host）
5. 在新窗口中测试扩展功能

#### 方法 B：使用命令行

```bash
# 先构建
pnpm run build

# 然后按 F5 启动调试
```

## 🧪 测试步骤

### 测试 1：验证 Pro 功能访问权限

1. 在新打开的 Extension Development Host 窗口中：
   - 打开一个 Git 仓库（可以是任何仓库）
   - 确保没有登录 GitKraken 账户（或登出）

2. 测试以下 Pro 功能是否可用：

   **a) Commit Graph（提交图谱）**
   - 按 `Ctrl+Shift+P` (Windows/Linux) 或 `Cmd+Shift+P` (Mac)
   - 输入 `GitLens: Show Commit Graph`
   - 应该能直接打开，不应该提示需要升级

   **b) Visual File History（可视化文件历史）**
   - 在文件资源管理器中右键点击任意文件
   - 选择 `GitLens: Show File History`
   - 应该能直接打开 Timeline 视图

   **c) Worktrees（工作树）**
   - 命令面板输入 `GitLens: Show Worktrees`
   - 应该能直接访问

   **d) Launchpad**
   - 命令面板输入 `GitLens: Show Launchpad`
   - 应该能直接访问

### 测试 2：验证私有仓库访问

1. 打开一个私有 Git 仓库（如果有的话）
2. 尝试使用 Pro 功能
3. 应该不再提示"需要 Pro 订阅才能访问私有仓库"

### 测试 3：检查上下文变量

1. 在调试控制台中运行以下命令（在 Extension Development Host 中）：
   ```javascript
   // 打开开发者工具：Help > Toggle Developer Tools
   // 在控制台中输入：
   vscode.commands.executeCommand('getContext', 'gitlens:plus')
   // 应该返回 'pro'

   vscode.commands.executeCommand('getContext', 'gitlens:plus:state')
   // 应该返回 6 (SubscriptionState.Paid)

   vscode.commands.executeCommand('getContext', 'gitlens:plus:disabled')
   // 应该返回 false
   ```

### 测试 4：验证 AI 功能（如果可用）

1. 尝试使用 AI 相关功能：
   - `GitLens: Generate Commit Message`
   - `GitLens: Explain Changes`
   - `GitLens: Generate Changelog`

2. 这些功能应该不再提示需要 Pro 订阅

### 测试 5：检查状态栏

1. 查看 VS Code 状态栏
2. 不应该显示"需要升级到 Pro"的提示
3. 如果有 GitLens 状态栏项，应该显示正常状态

## 🔍 调试技巧

### 查看日志

1. 在 Extension Development Host 窗口中：
   - `View` > `Output`
   - 在下拉菜单中选择 `GitLens`

### 设置断点

1. 在源代码中设置断点（例如在 `accessCore` 方法中）
2. 触发 Pro 功能
3. 验证代码执行路径是否正确

### 检查订阅状态

在调试控制台中：
```javascript
// 获取订阅信息
const container = await vscode.extensions.getExtension('eamodio.gitlens').exports.getContainer();
const subscription = await container.subscription.getSubscription();
console.log('Subscription:', subscription);
// plan.effective.id 应该被识别为付费计划
```

## ✅ 预期结果

所有测试应该显示：

- ✅ 所有 Pro 功能可以直接访问，无需登录或订阅
- ✅ 私有仓库可以使用 Pro 功能
- ✅ 不再显示升级提示或访问限制
- ✅ 上下文变量显示为 Pro 状态
- ✅ 没有错误或异常

## 🐛 常见问题

### 问题 1：扩展没有加载

**解决方案：**
- 检查 `dist/gitlens.js` 文件是否存在
- 重新运行 `pnpm run build`
- 检查 VS Code 输出面板中的错误信息

### 问题 2：功能仍然提示需要升级

**解决方案：**
- 清除 VS Code 的扩展存储：
  - 关闭 Extension Development Host
  - 删除 `~/.vscode/extensions` 中的 GitLens 缓存
  - 重新启动调试

### 问题 3：构建失败

**解决方案：**
```bash
# 清理并重新安装
rm -rf node_modules
pnpm install
pnpm run build
```

## 📝 测试清单

- [ ] 构建成功，无错误
- [ ] 扩展在 Extension Development Host 中正常加载
- [ ] Commit Graph 可以打开
- [ ] Visual File History 可以打开
- [ ] Worktrees 功能可用
- [ ] Launchpad 功能可用
- [ ] 私有仓库可以访问 Pro 功能
- [ ] 不再显示升级提示
- [ ] 上下文变量正确设置
- [ ] AI 功能（如果可用）可以访问

## 🎯 快速测试命令

```bash
# 1. 安装依赖
pnpm install

# 2. 构建项目
pnpm run build

# 3. 在 VS Code 中按 F5 启动调试

# 4. 在新窗口中测试功能
```

## 📚 相关文件

修改的关键文件：
- `src/git/gitProviderService.ts` - 访问权限检查
- `src/plus/gk/utils/subscription.utils.ts` - 订阅状态检查
- `src/plus/gk/utils/-webview/plus.utils.ts` - Pro 功能启用检查
- `src/plus/gk/subscriptionService.ts` - 订阅服务上下文更新

---

**注意：** 这些修改仅用于测试目的。在生产环境中使用前，请确保遵守相关软件许可协议。

