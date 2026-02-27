const { displayLoading, displayError } = require('./display');
const { GAME_STATUS } = require('./processor');

/**
 * 调度器类
 */
class Scheduler {
  /**
   * 创建调度器实例
   * @param {Function} taskFn - 要执行的任务函数
   * @param {Object} options - 配置选项
   * @param {number} options.defaultInterval - 默认间隔（毫秒）
   * @param {number} options.inProgressInterval - 进行中比赛更新间隔（毫秒）
   * @param {number} options.scheduledInterval - 未开始比赛更新间隔（毫秒）
   * @param {number} options.finishedInterval - 已结束比赛更新间隔（毫秒）
   */
  constructor(taskFn, options = {}) {
    this.taskFn = taskFn;
    this.options = {
      defaultInterval: 30000, // 30秒
      inProgressInterval: 30000, // 30秒
      scheduledInterval: 300000, // 5分钟
      finishedInterval: 600000, // 10分钟
      ...options,
    };

    this.timer = null;
    this.isRunning = false;
    this.lastResult = null;
    this.errorCount = 0;
    this.maxErrors = 3;
  }

  /**
   * 根据比赛结果计算最佳更新间隔
   * @param {Array} games - 处理后的比赛数组
   * @returns {number} 建议的更新间隔（毫秒）
   */
  calculateOptimalInterval(games) {
    if (!games || games.length === 0) {
      return this.options.scheduledInterval;
    }

    // 检查是否有进行中的比赛
    const hasInProgress = games.some(game => game.status === GAME_STATUS.IN_PROGRESS);
    const hasScheduled = games.some(game => game.status === GAME_STATUS.SCHEDULED);

    if (hasInProgress) {
      return this.options.inProgressInterval;
    }

    if (hasScheduled) {
      return this.options.scheduledInterval;
    }

    // 只有已结束的比赛
    return this.options.finishedInterval;
  }

  /**
   * 执行任务并处理结果
   */
  async executeTask() {
    try {
      displayLoading('获取比赛数据...');
      const result = await this.taskFn();
      this.lastResult = result;
      this.errorCount = 0; // 重置错误计数

      // 根据结果计算下一次更新时间
      if (result && result.games) {
        const interval = this.calculateOptimalInterval(result.games);
        this.reschedule(interval);
      }

      return result;
    } catch (error) {
      this.errorCount++;
      displayError('获取数据失败', error);

      // 如果连续失败多次，增加重试间隔
      if (this.errorCount >= this.maxErrors) {
        const backoffInterval = Math.min(
          this.options.defaultInterval * Math.pow(2, this.errorCount - this.maxErrors),
          300000 // 最大5分钟
        );
        console.log(`连续失败 ${this.errorCount} 次，下次重试间隔: ${backoffInterval / 1000}秒`);
        this.reschedule(backoffInterval);
      }

      throw error;
    }
  }

  /**
   * 重新调度任务
   * @param {number} interval - 新的间隔时间（毫秒）
   */
  reschedule(interval) {
    if (!this.isRunning) return;

    // 清除现有定时器
    if (this.timer) {
      clearTimeout(this.timer);
    }

    // 设置新定时器
    this.timer = setTimeout(() => {
      this.executeTask();
    }, interval);

    // 显示下次更新时间（可选）
    const nextUpdate = new Date(Date.now() + interval);
    // console.log(`下次更新: ${nextUpdate.toLocaleTimeString('zh-CN')}`);
  }

  /**
   * 启动调度器
   * @param {number} initialInterval - 初始间隔（毫秒）
   */
  start(initialInterval = null) {
    if (this.isRunning) {
      console.log('调度器已经在运行中');
      return;
    }

    this.isRunning = true;
    const interval = initialInterval || this.options.defaultInterval;

    // 立即执行第一次任务
    this.executeTask().then(() => {
      // 第一次执行成功后，根据结果调度下一次
      if (this.lastResult && this.lastResult.games) {
        const optimalInterval = this.calculateOptimalInterval(this.lastResult.games);
        this.reschedule(optimalInterval);
      } else {
        this.reschedule(interval);
      }
    }).catch(() => {
      // 第一次执行失败，使用默认间隔重试
      this.reschedule(interval);
    });

    console.log(`调度器已启动，初始间隔: ${interval / 1000}秒`);
  }

  /**
   * 停止调度器
   */
  stop() {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    console.log('调度器已停止');
  }

  /**
   * 更新配置
   * @param {Object} newOptions - 新的配置选项
   */
  updateOptions(newOptions) {
    this.options = { ...this.options, ...newOptions };
    console.log('调度器配置已更新');
  }

  /**
   * 获取当前状态
   * @returns {Object} 调度器状态
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      errorCount: this.errorCount,
      lastResult: this.lastResult ? '有数据' : '无数据',
      options: this.options,
    };
  }
}

/**
 * 创建简单间隔调度器（不使用动态间隔）
 * @param {Function} taskFn - 要执行的任务函数
 * @param {number} interval - 间隔时间（毫秒）
 * @returns {Object} 调度器控制对象
 */
function createSimpleScheduler(taskFn, interval = 30000) {
  let timer = null;
  let isRunning = false;

  function start() {
    if (isRunning) return;

    isRunning = true;
    console.log(`开始定时任务，间隔: ${interval / 1000}秒`);

    // 立即执行一次
    taskFn().catch(error => {
      console.error('定时任务执行失败:', error.message);
    });

    // 设置定时器
    timer = setInterval(() => {
      taskFn().catch(error => {
        console.error('定时任务执行失败:', error.message);
      });
    }, interval);
  }

  function stop() {
    if (!isRunning) return;

    isRunning = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    console.log('定时任务已停止');
  }

  function updateInterval(newInterval) {
    const wasRunning = isRunning;

    if (wasRunning) {
      stop();
    }

    interval = newInterval;
    console.log(`更新间隔为: ${interval / 1000}秒`);

    if (wasRunning) {
      start();
    }
  }

  return {
    start,
    stop,
    updateInterval,
    getStatus: () => ({ isRunning, interval }),
  };
}

module.exports = {
  Scheduler,
  createSimpleScheduler,
};