#!/usr/bin/env node

const { program } = require('commander');
const { getTodayGames, testConnection } = require('./src/api');
const { processGames, formatDateDisplay, getTodayDate } = require('./src/processor');
const { displayGames, displayHelp, displayConnectionTest, displayError } = require('./src/display');
const { createSimpleScheduler } = require('./src/scheduler');

/**
 * 获取并显示比赛数据
 * @param {string} date - 日期字符串 (YYYY-MM-DD)
 * @param {boolean} clearScreen - 是否清屏
 * @returns {Promise<Object>} 处理后的比赛数据
 */
async function fetchAndDisplayGames(date, clearScreen = false) {
  try {
    const games = await getTodayGames(); // 注意：这里暂时硬编码为今天，需要修改为支持指定日期
    const processedGames = processGames(games);
    const dateDisplay = formatDateDisplay(date || getTodayDate());

    displayGames(processedGames, dateDisplay, clearScreen);

    return {
      success: true,
      games: processedGames,
      rawCount: games.length,
      processedCount: processedGames.length,
    };
  } catch (error) {
    displayError('获取或显示比赛数据失败', error);
    return {
      success: false,
      error: error.message,
      games: [],
    };
  }
}

/**
 * 持续监控模式
 * @param {number} interval - 更新间隔（秒）
 */
function startMonitoring(interval = 30) {
  console.log(`🚀 启动持续监控模式，更新间隔: ${interval}秒`);
  console.log('按 Ctrl+C 退出\n');

  const scheduler = createSimpleScheduler(
    () => fetchAndDisplayGames(getTodayDate(), true),
    interval * 1000
  );

  scheduler.start();

  // 处理退出信号
  process.on('SIGINT', () => {
    console.log('\n👋 正在退出...');
    scheduler.stop();
    process.exit(0);
  });
}

/**
 * 单次运行模式
 */
async function runOnce() {
  console.log('🏀 获取当天NBA比赛数据...\n');
  await fetchAndDisplayGames(getTodayDate(), false);
  process.exit(0);
}

/**
 * 测试API连接
 */
async function testApiConnection() {
  console.log('🔌 测试API连接...');
  const success = await testConnection();
  displayConnectionTest(success, success ? '可以正常获取比赛数据' : '');
  process.exit(success ? 0 : 1);
}

/**
 * 主函数
 */
async function main() {
  program
    .name('nba-scores')
    .description('NBA比赛数据实时展示命令行工具')
    .version('1.0.0')
    .option('-d, --date <date>', '指定日期 (格式: YYYY-MM-DD)')
    .option('-o, --once', '单次运行模式，不持续监控')
    .option('-i, --interval <seconds>', '更新间隔时间（秒）', '30')
    .option('-t, --test', '测试API连接')
    .option('--help', '显示帮助信息');

  program.parse(process.argv);

  const options = program.opts();

  // 显示帮助信息
  if (options.help) {
    displayHelp();
    process.exit(0);
  }

  // 测试API连接
  if (options.test) {
    await testApiConnection();
    return;
  }

  // 检查API密钥
  if (!process.env.NBA_API_KEY) {
    console.error('❌ 错误: NBA_API_KEY 环境变量未设置');
    console.error('请在 .env 文件中设置 NBA_API_KEY=your_api_key');
    console.error('或运行: cp .env.example .env 然后编辑 .env 文件');
    process.exit(1);
  }

  // 单次运行模式
  if (options.once) {
    await runOnce();
    return;
  }

  // 持续监控模式
  const interval = parseInt(options.interval, 10);
  if (isNaN(interval) || interval < 5) {
    console.error('❌ 错误: 更新间隔必须大于等于5秒');
    process.exit(1);
  }

  startMonitoring(interval);
}

// 执行主函数
if (require.main === module) {
  main().catch(error => {
    console.error('❌ 程序运行失败:', error.message);
    process.exit(1);
  });
}

module.exports = {
  fetchAndDisplayGames,
  startMonitoring,
  runOnce,
  testApiConnection,
};