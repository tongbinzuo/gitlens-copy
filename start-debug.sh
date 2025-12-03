#!/bin/bash

# GitLens 扩展调试启动脚本（适用于 Cursor）

echo "🚀 启动 GitLens 扩展调试模式"
echo "================================"
echo ""

# 检查 Node.js 版本
source ~/.nvm/nvm.sh 2>/dev/null || true
if command -v nvm &> /dev/null; then
    nvm use 22 2>/dev/null || echo "⚠️  无法切换到 Node.js 22，使用当前版本"
fi

# 检查是否已构建
if [ ! -f "dist/gitlens.js" ]; then
    echo "📦 构建项目..."
    pnpm run build
    if [ $? -ne 0 ]; then
        echo "❌ 构建失败！"
        exit 1
    fi
    echo "✅ 构建完成"
    echo ""
fi

# 获取项目路径
PROJECT_PATH="$(pwd)"

echo "📂 项目路径: $PROJECT_PATH"
echo ""

# 尝试使用不同的命令启动
if command -v cursor &> /dev/null; then
    echo "🎯 使用 cursor 命令启动（禁用已安装的 GitLens 以避免冲突）..."
    cursor --profile=Debugging --extensionDevelopmentPath="$PROJECT_PATH" --disable-extension=eamodio.gitlens &
elif command -v code &> /dev/null; then
    echo "🎯 使用 code 命令启动（禁用已安装的 GitLens 以避免冲突）..."
    code --profile=Debugging --extensionDevelopmentPath="$PROJECT_PATH" --disable-extension=eamodio.gitlens &
else
    echo "❌ 未找到 cursor 或 code 命令"
    echo ""
    echo "请手动执行以下步骤："
    echo "1. 在 Cursor 中打开调试面板 (Cmd+Shift+D)"
    echo "2. 选择 'Watch & Run' 配置"
    echo "3. 点击绿色播放按钮"
    exit 1
fi

echo ""
echo "✅ 已启动扩展开发模式"
echo ""
echo "📝 下一步："
echo "1. 在新打开的窗口中打开一个 Git 仓库"
echo "2. 测试 Pro 功能是否可用"
echo "3. 按 Ctrl+Shift+P 输入 'GitLens: Show Commit Graph' 测试"
echo ""

