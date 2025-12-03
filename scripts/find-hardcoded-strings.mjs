#!/usr/bin/env node

/**
 * 查找 src 目录下所有硬编码的英文提示信息
 *
 * 该脚本会递归遍历 src 目录，查找以下类型的硬编码英文文本：
 * 1. message, label, title, description, placeholder, tooltip 等属性中的字符串
 * 2. VS Code API 调用中的硬编码消息（showWarningMessage, showErrorMessage 等）
 * 3. 直接渲染的英文描述文本
 * 4. 其他常见的用户可见字符串
 */

import { readFileSync, readdirSync, statSync, writeFileSync } from 'fs';
import { join, relative, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 项目根目录
const ROOT_DIR = join(__dirname, '..');
const SRC_DIR = join(ROOT_DIR, 'src');

// 支持的文件扩展名
const SUPPORTED_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

// 需要检查的属性名（常见的用户可见文本属性）
const TEXT_PROPERTIES = [
	'message',
	'label',
	'title',
	'description',
	'placeholder',
	'tooltip',
	'caption',
	'detail',
	'prompt',
	'value',
	'text',
	'content',
	'name', // 某些情况下 name 也可能是用户可见的
	'error',
	'warning',
	'info',
	'success',
];

// VS Code API 方法（通常包含用户可见的消息）
const VSCODE_MESSAGE_APIS = [
	'showWarningMessage',
	'showErrorMessage',
	'showInformationMessage',
	'showInputBox',
	'showQuickPick',
	'showOpenDialog',
	'showSaveDialog',
	'showWorkspaceFolderPick',
	'createStatusBarItem',
	'setStatusBarMessage',
];

// 常见的英文单词模式（用于识别英文文本）
const ENGLISH_WORD_PATTERN = /\b(the|is|are|was|were|be|been|being|have|has|had|do|does|did|will|would|should|could|may|might|can|must|this|that|these|those|a|an|and|or|but|if|then|else|when|where|what|who|which|why|how|not|no|yes|to|of|in|on|at|for|with|from|by|as|about|into|through|during|including|against|among|throughout|despite|towards|upon|concerning|to|of|in|for|on|with|at|by|from|up|about|into|through|during|including|against|among|throughout|despite|towards|upon|concerning|unable|unable|error|warning|info|success|failed|failed|cannot|could not|should not|will not|does not|do not|did not|has not|have not|had not|is not|are not|was not|were not)\b/i;

// 最小英文文本长度（避免匹配太短的字符串）
const MIN_ENGLISH_LENGTH = 3;

/**
 * 判断字符串是否包含英文内容
 * @param {string} str - 要检查的字符串
 * @returns {boolean} - 是否包含英文
 */
function containsEnglish(str) {
	// 移除常见的代码标识符和特殊字符
	const cleaned = str.replace(/[{}[\]()<>:;=+\-*/%&|!?.,;'"`~@#$^\\]/g, ' ').trim();

	// 检查长度
	if (cleaned.length < MIN_ENGLISH_LENGTH) {
		return false;
	}

	// 检查是否包含常见英文单词
	if (ENGLISH_WORD_PATTERN.test(cleaned)) {
		return true;
	}

	// 检查是否包含连续的英文字母（至少3个）
	const englishLetterPattern = /[a-zA-Z]{3,}/;
	if (englishLetterPattern.test(cleaned)) {
		// 进一步检查：如果包含空格分隔的多个单词，很可能是英文
		const words = cleaned.split(/\s+/).filter(w => w.length > 0);
		if (words.length >= 2) {
			return true;
		}
		// 单个长单词也可能是英文（如 "Unable", "Error" 等）
		if (words.length === 1 && words[0].length >= 4) {
			return true;
		}
	}

	return false;
}

/**
 * 检查字符串是否应该被忽略（代码相关的字符串）
 * @param {string} str - 要检查的字符串
 * @returns {boolean} - 是否应该忽略
 */
function shouldIgnore(str) {
	// 忽略纯数字
	if (/^\d+$/.test(str.trim())) {
		return true;
	}

	// 忽略纯符号
	if (/^[^\w\s]+$/.test(str.trim())) {
		return true;
	}

	// 忽略常见的代码标识符
	const codePatterns = [
		/^[a-z][a-zA-Z0-9]*$/, // 驼峰命名（单个单词）
		/^[A-Z][a-zA-Z0-9]*$/, // 帕斯卡命名（单个单词）
		/^[a-z_][a-zA-Z0-9_]*$/, // 下划线命名（单个单词）
		/^[A-Z_][A-Z0-9_]*$/, // 常量命名（单个单词）
		/^[a-z]+:[a-z]+$/, // 命名空间格式（如 "git:status"）
		/^[a-z]+\.[a-z]+$/, // 点号分隔（如 "git.status"）
		/^[a-z]+-[a-z]+$/, // 短横线分隔（如 "git-status"）
	];

	const trimmed = str.trim();
	if (codePatterns.some(pattern => pattern.test(trimmed) && trimmed.length < 30)) {
		return true;
	}

	// 忽略 URL、路径、命令等
	if (/^(https?|file|git|ssh|ftp):\/\//i.test(str) ||
		/^[\/\\]/.test(str) ||
		/^[a-z]+:\s*/.test(str) ||
		/^%[a-z]+%/i.test(str)) {
		return true;
	}

	// 忽略常见的代码注释标记
	if (/^\/\/|\/\*|\*\/|\* |TODO|FIXME|NOTE|HACK|XXX/i.test(str)) {
		return true;
	}

	return false;
}

/**
 * 从代码中提取字符串字面量
 * @param {string} content - 文件内容
 * @param {string} filePath - 文件路径
 * @returns {Array} - 找到的硬编码字符串数组
 */
function extractHardcodedStrings(content, filePath) {
	const results = [];
	const lines = content.split('\n');

	// 模式1: 查找属性赋值中的字符串（如 message: "xxx", label: 'xxx'）
	const propertyPattern = new RegExp(
		`(?:^|\\s|,|\\{)(?:${TEXT_PROPERTIES.join('|')})\\s*[:=]\\s*['"\`]([^'"\`]+)['"\`]`,
		'gmi'
	);

	// 模式2: VS Code API 调用中的字符串参数
	const vscodeApiPattern = new RegExp(
		`(?:${VSCODE_MESSAGE_APIS.join('|')})\\s*\\(\\s*['"\`]([^'"\`]+)['"\`]`,
		'gmi'
	);

	// 模式3: 模板字符串中的英文文本（简单匹配）
	const templateStringPattern = /`([^`]+)`/g;

	// 模式4: 普通字符串字面量（单引号或双引号）
	const stringLiteralPattern = /['"]([^'"]+)['"]/g;

	// 收集所有匹配的字符串
	const foundStrings = new Set();

	// 检查每一行
	lines.forEach((line, lineNumber) => {
		// 跳过注释行
		if (/^\s*\/\//.test(line) || /^\s*\/\*/.test(line)) {
			return;
		}

		// 模式1: 属性赋值
		let match;
		while ((match = propertyPattern.exec(line)) !== null) {
			const str = match[1];
			if (!shouldIgnore(str) && containsEnglish(str)) {
				foundStrings.add(JSON.stringify({ line: lineNumber + 1, content: str, type: 'property' }));
			}
		}

		// 模式2: VS Code API 调用
		while ((match = vscodeApiPattern.exec(line)) !== null) {
			const str = match[1];
			if (!shouldIgnore(str) && containsEnglish(str)) {
				foundStrings.add(JSON.stringify({ line: lineNumber + 1, content: str, type: 'vscode-api' }));
			}
		}

		// 模式3: 模板字符串（更严格的检查）
		while ((match = templateStringPattern.exec(line)) !== null) {
			const str = match[1];
			// 跳过包含 ${} 的复杂模板字符串
			if (!str.includes('${') && !shouldIgnore(str) && containsEnglish(str)) {
				foundStrings.add(JSON.stringify({ line: lineNumber + 1, content: str, type: 'template' }));
			}
		}

		// 模式4: 普通字符串（需要更严格的上下文检查）
		// 检查是否在常见的用户可见上下文中
		const userVisibleContext = /(?:message|label|title|description|placeholder|tooltip|text|content|error|warning|info|success|prompt|detail|caption)\s*[:=]\s*['"]/i;
		if (userVisibleContext.test(line)) {
			while ((match = stringLiteralPattern.exec(line)) !== null) {
				const str = match[1];
				if (!shouldIgnore(str) && containsEnglish(str)) {
					foundStrings.add(JSON.stringify({ line: lineNumber + 1, content: str, type: 'string' }));
				}
			}
		}
	});

	// 转换为结果数组
	foundStrings.forEach(str => {
		try {
			results.push(JSON.parse(str));
		} catch (e) {
			// 忽略解析错误
		}
	});

	return results;
}

/**
 * 递归遍历目录
 * @param {string} dir - 目录路径
 * @param {Array} results - 结果数组
 */
function walkDirectory(dir, results = []) {
	try {
		const entries = readdirSync(dir);

		for (const entry of entries) {
			// 跳过以 '@' 开头的文件夹
			if (entry.startsWith('@')) {
				continue;
			}

			const fullPath = join(dir, entry);

			try {
				const stat = statSync(fullPath);

				if (stat.isDirectory()) {
					// 递归遍历子目录
					walkDirectory(fullPath, results);
				} else if (stat.isFile()) {
					// 检查文件扩展名
					const ext = extname(entry);
					if (SUPPORTED_EXTENSIONS.includes(ext)) {
						try {
							const content = readFileSync(fullPath, 'utf-8');
							const hardcodedStrings = extractHardcodedStrings(content, fullPath);

							if (hardcodedStrings.length > 0) {
								const relativePath = relative(ROOT_DIR, fullPath);
								results.push({
									file: relativePath,
									strings: hardcodedStrings,
								});
							}
						} catch (error) {
							console.error(`Error reading file ${fullPath}:`, error.message);
						}
					}
				}
			} catch (error) {
				// 忽略无法访问的文件/目录
				if (error.code !== 'EACCES' && error.code !== 'ENOENT') {
					console.error(`Error accessing ${fullPath}:`, error.message);
				}
			}
		}
	} catch (error) {
		console.error(`Error reading directory ${dir}:`, error.message);
	}

	return results;
}

/**
 * 主函数
 */
function main() {
	console.log('🔍 开始查找硬编码的英文提示信息...\n');
	console.log(`📁 扫描目录: ${SRC_DIR}\n`);

	const startTime = Date.now();
	const results = walkDirectory(SRC_DIR);
	const endTime = Date.now();

	console.log(`\n✅ 扫描完成！耗时: ${((endTime - startTime) / 1000).toFixed(2)} 秒\n`);

	// 统计信息
	let totalStrings = 0;
	const typeCount = {
		property: 0,
		'vscode-api': 0,
		template: 0,
		string: 0,
	};

	results.forEach(result => {
		totalStrings += result.strings.length;
		result.strings.forEach(s => {
			typeCount[s.type] = (typeCount[s.type] || 0) + 1;
		});
	});

	console.log('📊 统计信息:');
	console.log(`   文件数: ${results.length}`);
	console.log(`   硬编码字符串总数: ${totalStrings}`);
	console.log(`   类型分布:`);
	console.log(`     - 属性赋值: ${typeCount.property}`);
	console.log(`     - VS Code API: ${typeCount['vscode-api']}`);
	console.log(`     - 模板字符串: ${typeCount.template}`);
	console.log(`     - 普通字符串: ${typeCount.string}`);
	console.log('');

	// 输出结果
	if (results.length === 0) {
		console.log('✨ 未找到硬编码的英文提示信息！');
		return;
	}

	console.log('📝 发现的硬编码字符串:\n');

	// 生成文本报告内容
	let textReport = '';
	textReport += '='.repeat(80) + '\n';
	textReport += '硬编码英文提示信息报告\n';
	textReport += '='.repeat(80) + '\n';
	textReport += `生成时间: ${new Date().toLocaleString('zh-CN')}\n`;
	textReport += `扫描目录: ${SRC_DIR}\n`;
	textReport += `文件数: ${results.length}\n`;
	textReport += `硬编码字符串总数: ${totalStrings}\n`;
	textReport += `类型分布:\n`;
	textReport += `  - 属性赋值: ${typeCount.property}\n`;
	textReport += `  - VS Code API: ${typeCount['vscode-api']}\n`;
	textReport += `  - 模板字符串: ${typeCount.template}\n`;
	textReport += `  - 普通字符串: ${typeCount.string}\n`;
	textReport += '='.repeat(80) + '\n\n';

	// 按文件组织内容
	results.forEach((result, fileIndex) => {
		textReport += `\n${'─'.repeat(80)}\n`;
		textReport += `[${fileIndex + 1}/${results.length}] ${result.file}\n`;
		textReport += `${'─'.repeat(80)}\n`;

		// 按行号排序
		const sortedStrings = result.strings.sort((a, b) => a.line - b.line);

		sortedStrings.forEach((s, index) => {
			const typeLabel = {
				property: '属性',
				'vscode-api': 'VS Code API',
				template: '模板字符串',
				string: '字符串',
			}[s.type] || s.type;

			textReport += `\n  ${index + 1}. [${typeLabel}] 第 ${s.line} 行:\n`;
			textReport += `     内容: "${s.content}"\n`;
			textReport += `     位置: ${result.file}:${s.line}\n`;
		});

		textReport += '\n';
	});

	// 控制台输出（简化版）
	results.forEach(result => {
		console.log(`\n📄 ${result.file}`);
		result.strings.forEach(s => {
			const typeLabel = {
				property: '属性',
				'vscode-api': 'VS Code API',
				template: '模板字符串',
				string: '字符串',
			}[s.type] || s.type;

			console.log(`   [${typeLabel}] 第 ${s.line} 行: ${s.content}`);
		});
	});

	// 保存文本报告
	const textOutputFile = join(ROOT_DIR, 'hardcoded-strings-report.txt');
	try {
		writeFileSync(textOutputFile, textReport, 'utf-8');
		console.log(`\n💾 文本报告已保存到: ${textOutputFile}`);
	} catch (error) {
		console.error('保存文本报告文件失败:', error.message);
	}

	// 保存 JSON 报告（用于程序处理）
	const jsonOutputFile = join(ROOT_DIR, 'hardcoded-strings-report.json');
	try {
		writeFileSync(
			jsonOutputFile,
			JSON.stringify({
				summary: {
					totalFiles: results.length,
					totalStrings: totalStrings,
					typeCount: typeCount,
					scanTime: new Date().toISOString(),
					scanDirectory: SRC_DIR,
				},
				results: results,
			}, null, 2),
			'utf-8'
		);
		console.log(`💾 JSON 报告已保存到: ${jsonOutputFile}`);
	} catch (error) {
		console.error('保存 JSON 报告文件失败:', error.message);
	}

	// 保存 CSV 报告（方便在 Excel 中查看）
	const csvOutputFile = join(ROOT_DIR, 'hardcoded-strings-report.csv');
	try {
		let csvContent = '文件路径,行号,类型,内容\n';
		results.forEach(result => {
			result.strings.forEach(s => {
				const typeLabel = {
					property: '属性',
					'vscode-api': 'VS Code API',
					template: '模板字符串',
					string: '字符串',
				}[s.type] || s.type;

				// CSV 转义：将双引号替换为两个双引号，并用双引号包裹整个字段
				const escapedContent = `"${s.content.replace(/"/g, '""')}"`;
				csvContent += `${result.file},${s.line},${typeLabel},${escapedContent}\n`;
			});
		});
		writeFileSync(csvOutputFile, csvContent, 'utf-8');
		console.log(`💾 CSV 报告已保存到: ${csvOutputFile}`);
	} catch (error) {
		console.error('保存 CSV 报告文件失败:', error.message);
	}
}

// 运行主函数
main();
