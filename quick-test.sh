#!/bin/bash

# GitLens Pro 功能快速测试脚本

echo "🚀 GitLens Pro 功能测试脚本"
echo "================================"
echo ""

# 检查 Node.js 版本
echo "📦 检查环境..."
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1,2)
REQUIRED_NODE="22.12"

if [ "$(printf '%s\n' "$REQUIRED_NODE" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_NODE" ]; then
    echo "❌ Node.js 版本需要 >= 22.12.0，当前版本: $(node --version)"
    exit 1
fi

echo "✅ Node.js: $(node --version)"
echo "✅ pnpm: $(pnpm --version)"
echo ""

# 检查依赖是否安装
if [ ! -d "node_modules" ]; then
    echo "📥 安装依赖..."
    pnpm install
    echo ""
fi

# 构建项目
echo "🔨 构建项目..."
pnpm run build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 构建成功！"
    echo ""
    echo "📝 下一步："
    echo "1. 在 VS Code 中按 F5 启动调试"
    echo "2. 或者选择 'Watch & Run' 配置（推荐）"
    echo "3. 在新打开的 Extension Development Host 窗口中测试 Pro 功能"
    echo ""
    echo "🧪 测试建议："
    echo "- 打开一个 Git 仓库"
    echo "- 尝试使用 Commit Graph (Ctrl+Shift+P > 'GitLens: Show Commit Graph')"
    echo "- 尝试使用 Visual File History"
    echo "- 检查是否不再提示需要升级"
    echo ""
else
    echo ""
    echo "❌ 构建失败，请检查错误信息"
    exit 1
fi

