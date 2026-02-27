const { GAME_STATUS, getGameStatus, formatGameTime, getScoreDisplay, processGame } = require('../src/processor');

describe('数据处理模块测试', () => {
  describe('getGameStatus 函数', () => {
    test('应正确识别已结束的比赛', () => {
      const game = { status: 'Final' };
      expect(getGameStatus(game)).toBe(GAME_STATUS.FINISHED);
    });

    test('应正确识别进行中的比赛', () => {
      const game = { status: 'In Progress' };
      expect(getGameStatus(game)).toBe(GAME_STATUS.IN_PROGRESS);
    });

    test('应正确识别未开始的比赛', () => {
      const game = { status: 'Scheduled' };
      expect(getGameStatus(game)).toBe(GAME_STATUS.SCHEDULED);

      const game2 = { status: 'Postponed' };
      expect(getGameStatus(game2)).toBe(GAME_STATUS.SCHEDULED);
    });

    test('应正确处理未知状态', () => {
      const game = { status: 'Unknown' };
      expect(getGameStatus(game)).toBe(GAME_STATUS.SCHEDULED);
    });
  });

  describe('formatGameTime 函数', () => {
    test('应正确格式化ISO时间字符串', () => {
      const dateTime = '2024-01-15T19:30:00Z';
      const formatted = formatGameTime(dateTime);
      // 注意：时区可能影响结果，这里检查是否包含时间部分
      expect(formatted).toMatch(/\d{2}:\d{2}/);
    });

    test('应处理无效时间字符串', () => {
      expect(formatGameTime('invalid')).toBe('时间格式错误');
      expect(formatGameTime(null)).toBe('时间未知');
      expect(formatGameTime(undefined)).toBe('时间未知');
    });
  });

  describe('getScoreDisplay 函数', () => {
    test('应正确显示未开始比赛的比分', () => {
      const game = {
        status: 'Scheduled',
        home_team_score: 0,
        visitor_team_score: 0,
      };
      expect(getScoreDisplay(game)).toBe('vs');
    });

    test('应正确显示已开始比赛的比分', () => {
      const game = {
        status: 'In Progress',
        home_team_score: 85,
        visitor_team_score: 78,
      };
      expect(getScoreDisplay(game)).toBe('78 - 85');
    });

    test('应处理缺失的比分数据', () => {
      const game = { status: 'In Progress' };
      expect(getScoreDisplay(game)).toBe('0 - 0');
    });
  });

  describe('processGame 函数', () => {
    const mockGame = {
      id: 1,
      date: '2024-01-15T19:30:00Z',
      status: 'Scheduled',
      home_team: { full_name: '洛杉矶湖人' },
      visitor_team: { full_name: '金州勇士' },
      home_team_score: 0,
      visitor_team_score: 0,
    };

    test('应正确处理比赛数据', () => {
      const result = processGame(mockGame);

      expect(result.id).toBe(1);
      expect(result.visitor).toBe('金州勇士');
      expect(result.home).toBe('洛杉矶湖人');
      expect(result.status).toBe(GAME_STATUS.SCHEDULED);
      expect(result.score).toBe('vs');
      expect(result.raw).toEqual(mockGame);
    });

    test('应处理缺失的球队信息', () => {
      const gameWithoutTeams = {
        id: 2,
        date: '2024-01-15T20:00:00Z',
        status: 'Scheduled',
      };

      const result = processGame(gameWithoutTeams);

      expect(result.visitor).toBe('未知客队');
      expect(result.home).toBe('未知主队');
    });
  });
});

describe('工具函数测试', () => {
  test('GAME_STATUS 常量应正确导出', () => {
    expect(GAME_STATUS.SCHEDULED).toBe('scheduled');
    expect(GAME_STATUS.IN_PROGRESS).toBe('in_progress');
    expect(GAME_STATUS.FINISHED).toBe('finished');
  });
});