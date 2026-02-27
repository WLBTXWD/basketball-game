const axios = require('axios');
require('dotenv').config();

const API_BASE_URL = 'https://api.balldontlie.io/v1';
const API_KEY = process.env.NBA_API_KEY;

if (!API_KEY) {
  console.error('错误: NBA_API_KEY 环境变量未设置');
  console.error('请在 .env 文件中设置 NBA_API_KEY=your_api_key');
  process.exit(1);
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Authorization': API_KEY,
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10秒超时
});

/**
 * 获取指定日期的比赛数据
 * @param {string} date - 日期字符串，格式：YYYY-MM-DD
 * @returns {Promise<Array>} 比赛数据数组
 */
async function getGamesByDate(date) {
  try {
    const response = await axiosInstance.get('/games', {
      params: {
        'dates[]': date,
        per_page: 100, // 获取最多100场比赛
        page: 1,
      },
    });

    return response.data.data || [];
  } catch (error) {
    console.error(`获取比赛数据失败 (日期: ${date}):`, error.message);

    // 如果是API错误，显示更多信息
    if (error.response) {
      console.error(`状态码: ${error.response.status}`);
      console.error(`错误信息: ${JSON.stringify(error.response.data)}`);
    }

    throw error;
  }
}

/**
 * 获取球队信息
 * @param {number} teamId - 球队ID
 * @returns {Promise<Object>} 球队信息
 */
async function getTeam(teamId) {
  try {
    const response = await axiosInstance.get(`/teams/${teamId}`);
    return response.data;
  } catch (error) {
    console.error(`获取球队信息失败 (ID: ${teamId}):`, error.message);
    throw error;
  }
}

/**
 * 获取球员信息
 * @param {number} playerId - 球员ID
 * @returns {Promise<Object>} 球员信息
 */
async function getPlayer(playerId) {
  try {
    const response = await axiosInstance.get(`/players/${playerId}`);
    return response.data;
  } catch (error) {
    console.error(`获取球员信息失败 (ID: ${playerId}):`, error.message);
    throw error;
  }
}

/**
 * 获取当天比赛数据
 * @returns {Promise<Array>} 当天比赛数据数组
 */
async function getTodayGames() {
  const today = new Date().toISOString().split('T')[0];
  return getGamesByDate(today);
}

/**
 * 测试API连接
 * @returns {Promise<boolean>} 连接是否成功
 */
async function testConnection() {
  try {
    // 尝试获取今天的比赛数据，但只请求少量数据
    const response = await axiosInstance.get('/games', {
      params: {
        per_page: 1,
        page: 1,
      },
    });

    return response.status === 200;
  } catch (error) {
    console.error('API连接测试失败:', error.message);
    return false;
  }
}

module.exports = {
  getGamesByDate,
  getTodayGames,
  getTeam,
  getPlayer,
  testConnection,
};