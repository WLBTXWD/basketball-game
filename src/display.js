const chalk = require('chalk');
const Table = require('cli-table3');
const { GAME_STATUS } = require('./processor');

/**
 * 颜色配置
 */
const COLORS = {
  [GAME_STATUS.SCHEDULED]: chalk.blue,      // 未开始 - 蓝色
  [GAME_STATUS.IN_PROGRESS]: chalk.yellow,  // 进行中 - 黄色
  [GAME_STATUS.FINISHED]: chalk.green,      // 已结束 - 绿色
  error: chalk.red,                         // 错误 - 红色
  info: chalk.cyan,                         // 信息 - 青色
  title: chalk.white.bold,                  // 标题 - 粗体白色
  header: chalk.cyan.bold,                  // 表头 - 粗体青色
  time: chalk.gray,                         // 时间 - 灰色
  // 直接颜色引用
  green: chalk.green,
  red: chalk.red,
  cyan: chalk.cyan,
  yellow: chalk.yellow,
  blue: chalk.blue,
  white: chalk.white,
  gray: chalk.gray,
};

/**
 * 清空终端屏幕
 */
function clearScreen() {
  process.stdout.write('\x1Bc'); // ANSI转义码清屏
}

/**
 * 显示标题和日期信息
 * @param {string} dateStr - 日期字符串
 */
function displayHeader(dateStr) {
  const title = chalk.bold.white.bgBlue(' NBA 比赛实时比分 ');
  const dateInfo = chalk.cyan(`📅 ${dateStr}`);
  const updateTime = chalk.gray(`🕒 更新时间: ${new Date().toLocaleTimeString('zh-CN')}`);

  console.log(`\n${title}`);
  console.log(`${dateInfo} | ${updateTime}\n`);
}

/**
 * 显示错误信息
 * @param {string} message - 错误信息
 * @param {Error} error - 错误对象（可选）
 */
function displayError(message, error = null) {
  console.log(COLORS.error('❌ ' + message));
  if (error) {
    console.log(COLORS.error(`    ${error.message}`));
  }
}

/**
 * 显示加载动画文本
 * @param {string} text - 加载文本
 */
function displayLoading(text = '加载比赛中...') {
  console.log(COLORS.info(`⏳ ${text}`));
}

/**
 * 显示无比赛信息
 * @param {string} dateStr - 日期字符串
 */
function displayNoGames(dateStr) {
  console.log(COLORS.info(`📭 ${dateStr} 没有NBA比赛安排`));
}

/**
 * 创建比赛表格
 * @param {Array} games - 处理后的比赛数组
 * @returns {Table} 表格实例
 */
function createGamesTable(games) {
  const table = new Table({
    head: [
      COLORS.header('时间'),
      COLORS.header('比赛'),
      COLORS.header('比分'),
      COLORS.header('状态'),
    ],
    colWidths: [10, 40, 15, 20],
    style: {
      head: ['cyan'],
      border: ['gray'],
    },
  });

  games.forEach(game => {
    const colorFn = COLORS[game.status] || chalk.white;
    const statusColor = COLORS[game.status] || chalk.white;

    const timeCell = COLORS.time(game.time);
    const matchCell = colorFn(`${game.visitor} @ ${game.home}`);
    const scoreCell = colorFn(game.score);
    const statusCell = statusColor(game.progress);

    table.push([timeCell, matchCell, scoreCell, statusCell]);
  });

  return table;
}

/**
 * 显示分组比赛
 * @param {Object} groupedGames - 按状态分组的比赛
 */
function displayGroupedGames(groupedGames) {
  const { in_progress: inProgress, scheduled, finished } = groupedGames;

  // 显示进行中的比赛
  if (inProgress.length > 0) {
    console.log(COLORS.title('🏀 进行中的比赛:'));
    const table = createGamesTable(inProgress);
    console.log(table.toString());
    console.log();
  }

  // 显示未开始的比赛
  if (scheduled.length > 0) {
    console.log(COLORS.title('⏳ 未开始的比赛:'));
    const table = createGamesTable(scheduled);
    console.log(table.toString());
    console.log();
  }

  // 显示已结束的比赛
  if (finished.length > 0) {
    console.log(COLORS.title('✅ 已结束的比赛:'));
    const table = createGamesTable(finished);
    console.log(table.toString());
    console.log();
  }
}

/**
 * 显示比赛统计数据
 * @param {Object} groupedGames - 按状态分组的比赛
 */
function displayStats(groupedGames) {
  const stats = [];
  const { in_progress: inProgress, scheduled, finished } = groupedGames;

  if (inProgress.length > 0) {
    stats.push(chalk.yellow(`🏀 ${inProgress.length} 场进行中`));
  }
  if (scheduled.length > 0) {
    stats.push(chalk.blue(`⏳ ${scheduled.length} 场未开始`));
  }
  if (finished.length > 0) {
    stats.push(chalk.green(`✅ ${finished.length} 场已结束`));
  }

  if (stats.length > 0) {
    console.log(chalk.gray('📊 ' + stats.join(' | ')));
  }
}

/**
 * 显示完整比赛信息
 * @param {Array} games - 处理后的比赛数组
 * @param {string} dateStr - 日期字符串
 * @param {boolean} clear - 是否清屏
 */
function displayGames(games, dateStr, clear = false) {
  if (clear) {
    clearScreen();
  }

  displayHeader(dateStr);

  if (!games || games.length === 0) {
    displayNoGames(dateStr);
    return;
  }

  const groupedGames = {
    [GAME_STATUS.IN_PROGRESS]: [],
    [GAME_STATUS.SCHEDULED]: [],
    [GAME_STATUS.FINISHED]: [],
  };

  games.forEach(game => {
    if (groupedGames[game.status]) {
      groupedGames[game.status].push(game);
    }
  });

  displayGroupedGames(groupedGames);
  displayStats(groupedGames);
}

/**
 * 显示帮助信息
 */
function displayHelp() {
  const helpTable = new Table({
    style: {
      head: ['cyan'],
      border: ['gray'],
    },
  });

  helpTable.push(
    [COLORS.header('命令'), COLORS.header('描述'), COLORS.header('示例')],
    [COLORS.info('nba-scores'), '查看当天比赛', COLORS.time('nba-scores')],
    [COLORS.info('nba-scores --date'), '查看指定日期比赛', COLORS.time('nba-scores --date 2024-01-15')],
    [COLORS.info('nba-scores --once'), '单次运行模式', COLORS.time('nba-scores --once')],
    [COLORS.info('nba-scores --interval'), '设置更新间隔(秒)', COLORS.time('nba-scores --interval 60')],
    [COLORS.info('nba-scores --help'), '显示帮助信息', COLORS.time('nba-scores --help')]
  );

  console.log(COLORS.title('NBA比赛实时比分工具 - 使用帮助\n'));
  console.log(helpTable.toString());
  console.log();
  console.log(COLORS.info('提示:'));
  console.log(COLORS.time('  • 默认以持续监控模式运行，按 Ctrl+C 退出'));
  console.log(COLORS.time('  • 使用 --once 参数只运行一次并退出'));
  console.log(COLORS.time('  • 使用 --interval 参数设置更新频率（秒）'));
}

/**
 * 显示API连接测试结果
 * @param {boolean} success - 是否成功
 * @param {string} message - 附加信息
 */
function displayConnectionTest(success, message = '') {
  if (success) {
    console.log(COLORS.green('✅ API连接成功！'));
    if (message) {
      console.log(COLORS.info(`   ${message}`));
    }
  } else {
    console.log(COLORS.error('❌ API连接失败'));
    if (message) {
      console.log(COLORS.error(`   ${message}`));
    }
    console.log(COLORS.info('请检查：'));
    console.log(COLORS.time('  1. 网络连接是否正常'));
    console.log(COLORS.time('  2. API密钥是否正确设置'));
    console.log(COLORS.time('  3. 是否超过API调用限制'));
  }
}

module.exports = {
  clearScreen,
  displayHeader,
  displayError,
  displayLoading,
  displayNoGames,
  displayGames,
  displayHelp,
  displayConnectionTest,
  COLORS,
};