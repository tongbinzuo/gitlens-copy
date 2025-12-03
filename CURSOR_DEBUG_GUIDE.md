# Cursor 中调试 GitLens 扩展指南

## 🔧 方法一：使用调试面板（推荐）

1. **打开调试面板**
   - 点击左侧边栏的 🐛 图标（Run and Debug）
   - 或按 `Cmd+Shift+D` (Mac) / `Ctrl+Shift+D` (Windows/Linux)

2. **选择调试配置**
   - 在顶部下拉菜单中选择 **"Watch & Run"**
   - 如果没有看到，点击下拉箭头查看所有配置

3. **启动调试**
   - 点击绿色的 ▶️ 播放按钮
   - 或按 `F5` 键

4. **如果还是没有反应**
   - 确保项目已经构建：`pnpm run build`
   - 检查是否有错误提示

## 🔧 方法二：使用命令行启动（最简单）

直接在终端运行以下命令：

```bash
# 1. 确保使用正确的 Node.js 版本
source ~/.nvm/nvm.sh
nvm use 22

# 2. 构建项目（如果还没构建）
pnpm run build

# 3. 启动监听模式（在一个终端窗口）
pnpm run watch

# 4. 在另一个终端，使用 code 命令启动扩展开发模式
code --profile=Debugging --extensionDevelopmentPath="$(pwd)"
```

或者使用 Cursor 的命令：

```bash
# 如果 Cursor 有类似的命令
cursor --profile=Debugging --extensionDevelopmentPath="$(pwd)"
```

## 🔧 方法三：手动配置调试

如果 F5 不工作，可以尝试：

1. **检查 launch.json**
   - 确保 `.vscode/launch.json` 文件存在
   - 检查配置是否正确

2. **使用任务先构建**
   - 按 `Cmd+Shift+B` (Mac) / `Ctrl+Shift+B` (Windows/Linux)
   - 选择 "watch" 任务
   - 然后再按 F5

3. **检查 Cursor 的调试扩展**
   - 确保安装了必要的调试扩展
   - Cursor 应该内置支持 VS Code 的调试功能

## 🔧 方法四：直接运行扩展（无需调试）

如果你想快速测试，可以直接运行：

```bash
# 构建项目
source ~/.nvm/nvm.sh
nvm use 22
pnpm run build

# 然后手动启动一个新的 Cursor/VS Code 窗口
# 在命令面板中运行：Developer: Install Extension from Location
# 选择当前项目目录
```

## 🐛 常见问题

### 问题 1：F5 没有反应

**解决方案：**
- 检查调试面板是否打开
- 确保选择了正确的调试配置
- 尝试点击绿色播放按钮而不是按 F5

### 问题 2：找不到调试配置

**解决方案：**
- 检查 `.vscode/launch.json` 文件是否存在
- 重新加载窗口：`Cmd+R` (Mac) / `Ctrl+R` (Windows/Linux)

### 问题 3：构建失败

**解决方案：**
```bash
# 清理并重新构建
rm -rf node_modules dist
pnpm install
pnpm run build
```

### 问题 4：扩展没有加载

**解决方案：**
- 确保 `dist/gitlens.js` 文件存在
- 检查输出面板中的错误信息
- 尝试使用 "Run" 配置而不是 "Watch & Run"

## ✅ 验证调试是否成功

当调试启动成功后，你应该看到：

1. **新的窗口打开** - Extension Development Host
2. **调试控制台** - 显示扩展加载信息
3. **调试工具栏** - 显示暂停、继续等按钮

在新窗口中：
- 打开一个 Git 仓库
- 测试 Pro 功能是否可用

## 📝 快速测试命令

```bash
# 一键启动（在项目根目录）
source ~/.nvm/nvm.sh && nvm use 22 && pnpm run build && code --profile=Debugging --extensionDevelopmentPath="$(pwd)"
```

---

**提示：** 如果以上方法都不行，可以尝试重启 Cursor 或检查 Cursor 的调试功能是否正常。

