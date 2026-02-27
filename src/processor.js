/**
 * 比赛状态常量
 */
const GAME_STATUS = {
  SCHEDULED: 'scheduled',      // 未开始
  IN_PROGRESS: 'in_progress',  // 进行中
  FINISHED: 'finished',        // 已结束
};

/**
 * 判断比赛状态
 * @param {Object} game - 比赛数据
 * @returns {string} 比赛状态
 */
function getGameStatus(game) {
  if (game.status === 'Final') {
    return GAME_STATUS.FINISHED;
  }

  if (game.status === 'In Progress') {
    return GAME_STATUS.IN_PROGRESS;
  }

  // 其他状态如 'Scheduled', 'Postponed' 等视为未开始
  return GAME_STATUS.SCHEDULED;
}

/**
 * 格式化比赛时间
 * @param {string} dateTime - ISO日期时间字符串
 * @returns {string} 格式化的时间字符串 (HH:MM)
 */
function formatGameTime(dateTime) {
  if (!dateTime) return '时间未知';

  try {
    const date = new Date(dateTime);
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return '时间格式错误';
    }
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch (error) {
    return '时间格式错误';
  }
}

/**
 * 获取比赛进度信息
 * @param {Object} game - 比赛数据
 * @returns {string} 进度信息
 */
function getGameProgress(game) {
  const status = getGameStatus(game);

  if (status === GAME_STATUS.SCHEDULED) {
    const gameTime = formatGameTime(game.date);
    return `🕐 ${gameTime}`;
  }

  if (status === GAME_STATUS.IN_PROGRESS) {
    const period = game.period || 1;
    const clock = game.time || '00:00';
    return `⏱️ Q${period} ${clock}`;
  }

  if (status === GAME_STATUS.FINISHED) {
    return '✅ 已结束';
  }

  return '';
}

/**
 * 获取比分显示字符串
 * @param {Object} game - 比赛数据
 * @returns {string} 比分字符串
 */
function getScoreDisplay(game) {
  const homeScore = game.home_team_score || 0;
  const visitorScore = game.visitor_team_score || 0;

  if (getGameStatus(game) === GAME_STATUS.SCHEDULED) {
    return 'vs';
  }

  return `${visitorScore} - ${homeScore}`;
}

/**
 * 获取比赛显示信息
 * @param {Object} game - 比赛数据
 * @returns {Object} 格式化后的比赛信息
 */
function processGame(game) {
  const status = getGameStatus(game);
  const progress = getGameProgress(game);
  const score = getScoreDisplay(game);

  return {
    id: game.id,
    time: formatGameTime(game.date),
    visitor: game.visitor_team ? game.visitor_team.full_name : '未知客队',
    home: game.home_team ? game.home_team.full_name : '未知主队',
    score,
    status,
    progress,
    raw: game, // 保留原始数据供其他用途
  };
}

/**
 * 处理比赛数据数组
 * @param {Array} games - 原始比赛数据数组
 * @returns {Array} 处理后的比赛信息数组
 */
function processGames(games) {
  if (!Array.isArray(games)) {
    return [];
  }

  return games.map(processGame);
}

/**
 * 按状态分组比赛
 * @param {Array} processedGames - 处理后的比赛数组
 * @returns {Object} 按状态分组的比赛
 */
function groupGamesByStatus(processedGames) {
  const grouped = {
    [GAME_STATUS.IN_PROGRESS]: [],
    [GAME_STATUS.SCHEDULED]: [],
    [GAME_STATUS.FINISHED]: [],
  };

  processedGames.forEach(game => {
    if (grouped[game.status]) {
      grouped[game.status].push(game);
    }
  });

  // 按时间排序：进行中的比赛在前，未开始的按时间排序，已结束的按时间倒序
  grouped[GAME_STATUS.SCHEDULED].sort((a, b) => {
    const timeA = a.raw.date ? new Date(a.raw.date).getTime() : 0;
    const timeB = b.raw.date ? new Date(b.raw.date).getTime() : 0;
    return timeA - timeB;
  });

  grouped[GAME_STATUS.FINISHED].sort((a, b) => {
    const timeA = a.raw.date ? new Date(a.raw.date).getTime() : 0;
    const timeB = b.raw.date ? new Date(b.raw.date).getTime() : 0;
    return timeB - timeA; // 倒序，最新的在前
  });

  return grouped;
}

/**
 * 获取当前日期字符串
 * @returns {string} 当前日期 YYYY-MM-DD
 */
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

/**
 * 获取日期显示字符串
 * @param {string} dateStr - 日期字符串 YYYY-MM-DD
 * @returns {string} 格式化的日期显示
 */
function formatDateDisplay(dateStr) {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return '今天';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return '明天';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      });
    }
  } catch (error) {
    return dateStr;
  }
}

module.exports = {
  GAME_STATUS,
  getGameStatus,
  formatGameTime,
  getGameProgress,
  getScoreDisplay,
  processGame,
  processGames,
  groupGamesByStatus,
  getTodayDate,
  formatDateDisplay,
};