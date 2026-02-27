#!/usr/bin/env node

// 设置环境变量优先级：.env文件 > 系统环境变量
require('dotenv').config();

// 检查Node.js版本
const currentNodeVersion = process.versions.node;
const semver = currentNodeVersion.split('.');
const major = parseInt(semver[0], 10);

if (major < 14) {
  console.error(
    `❌ 您正在运行 Node.js ${currentNodeVersion}\n` +
    `NBA Scores CLI 需要 Node.js 14.0.0 或更高版本。\n` +
    `请升级您的 Node.js 版本。`
  );
  process.exit(1);
}

// 导入主模块并执行
try {
  require('../index');
} catch (error) {
  console.error('❌ 启动失败:', error.message);
  console.error('请检查依赖是否已安装: npm install');
  process.exit(1);
}