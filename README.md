# NBA比赛数据实时展示命令行工具

一个在Windows终端中运行的NBA比赛数据实时展示工具，使用BallDontLie.io API获取实时比赛数据。

![示例截图](https://img.shields.io/badge/status-开发中-yellow)
![Node.js版本](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## 功能特性

- 🏀 实时显示当天所有NBA比赛比分
- ⏱️ 自动更新比赛状态（未开始、进行中、已结束）
- 🎨 终端美化表格显示，支持颜色区分
- 🔄 持续监控模式，可配置更新频率
- 📊 按比赛状态分组显示
- 🔌 支持API连接测试
- 🛡️ 错误处理和自动重试机制

## 安装要求

- Node.js 14.0.0 或更高版本
- BallDontLie.io API密钥（免费注册）

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/WLBTXWD/basketball-game.git
cd basketball-game
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置API密钥

复制环境变量示例文件并配置您的API密钥：

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置您的BallDontLie.io API密钥：

```env
NBA_API_KEY=your_api_key_here
```

### 4. 运行工具

#### 基本用法（持续监控模式）

```bash
npm start
# 或
npx nba-scores
```

#### 单次运行模式

```bash
npx nba-scores --once
```

#### 测试API连接

```bash
npx nba-scores --test
```

## 命令行参数

| 参数 | 缩写 | 描述 | 示例 |
|------|------|------|------|
| `--once` | `-o` | 单次运行模式，显示一次后退出 | `nba-scores --once` |
| `--interval` | `-i` | 设置更新间隔（秒） | `nba-scores --interval 60` |
| `--date` | `-d` | 查看指定日期比赛 | `nba-scores --date 2024-01-15` |
| `--test` | `-t` | 测试API连接 | `nba-scores --test` |
| `--help` | | 显示帮助信息 | `nba-scores --help` |
| `--version` | `-v` | 显示版本信息 | `nba-scores --version` |

## 使用示例

### 示例1：持续监控当天比赛（默认）

```bash
nba-scores
```

默认每30秒更新一次，按比赛状态自动调整更新频率：
- 进行中的比赛：每30秒更新
- 未开始的比赛：每5分钟更新
- 已结束的比赛：每10分钟更新

### 示例2：自定义更新频率

```bash
nba-scores --interval 60
```

设置更新间隔为60秒。

### 示例3：查看指定日期比赛

```bash
nba-scores --date 2024-01-15 --once
```

查看2024年1月15日的比赛数据（单次运行）。

### 示例4：单次运行并退出

```bash
nba-scores --once
```

获取一次当天比赛数据后退出。

## 输出示例

```
NBA 比赛实时比分
📅 今天 | 🕒 更新时间: 19:30:45

🏀 进行中的比赛:
┌──────────┬──────────────────────────────────────────┬───────────────┬────────────────────┐
│ 时间     │ 比赛                                     │ 比分          │ 状态               │
├──────────┼──────────────────────────────────────────┼───────────────┼────────────────────┤
│ 19:30    │ 金州勇士 @ 洛杉矶湖人                    │ 98 - 102      │ ⏱️ Q4 05:32        │
└──────────┴──────────────────────────────────────────┴───────────────┴────────────────────┘

⏳ 未开始的比赛:
┌──────────┬──────────────────────────────────────────┬───────────────┬────────────────────┐
│ 时间     │ 比赛                                     │ 比分          │ 状态               │
├──────────┼──────────────────────────────────────────┼───────────────┼────────────────────┤
│ 22:00    │ 波士顿凯尔特人 @ 迈阿密热火              │ vs            │ 🕐 22:00           │
└──────────┴──────────────────────────────────────────┴───────────────┴────────────────────┘

📊 🏀 1 场进行中 | ⏳ 1 场未开始
```

## 项目结构

```
basketball-game/
├── package.json          # 项目配置和依赖
├── .gitignore           # Git忽略文件
├── .env.example         # 环境变量示例
├── README.md           # 项目说明文档
├── index.js            # 主入口文件
├── bin/                # 命令行入口
│   └── nba-scores.js   # CLI可执行文件
├── src/                # 源代码目录
│   ├── api.js         # API客户端模块
│   ├── processor.js   # 数据处理模块
│   ├── display.js     # 显示模块（表格美化）
│   └── scheduler.js   # 调度模块（持续监控）
├── config/             # 配置文件
│   └── default.json   # 默认配置
└── tests/              # 测试目录
    └── basic.test.js  # 基本功能测试
```

## 开发指南

### 运行测试

```bash
npm test
```

### 开发模式（使用nodemon）

```bash
npm run dev
```

### 添加新功能

1. 在 `src/` 目录下创建新的模块
2. 在 `index.js` 中导入并集成
3. 添加相应的测试用例
4. 更新命令行参数（如果需要）

## 配置选项

### 环境变量 (.env)

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| `NBA_API_KEY` | BallDontLie.io API密钥 | 无（必需） |
| `UPDATE_INTERVAL_IN_PROGRESS` | 进行中比赛更新间隔（毫秒） | 30000 |
| `UPDATE_INTERVAL_SCHEDULED` | 未开始比赛更新间隔（毫秒） | 300000 |
| `UPDATE_INTERVAL_FINISHED` | 已结束比赛更新间隔（毫秒） | 600000 |
| `API_TIMEOUT` | API请求超时时间（毫秒） | 10000 |
| `MAX_RETRIES` | 最大重试次数 | 3 |

### 配置文件 (config/default.json)

```json
{
  "api": {
    "baseUrl": "https://api.balldontlie.io/v1",
    "timeout": 10000,
    "maxRetries": 3
  },
  "display": {
    "colors": {
      "scheduled": "blue",
      "in_progress": "yellow",
      "finished": "green"
    }
  }
}
```

## API使用说明

本工具使用 [BallDontLie.io](https://app.balldontlie.io/) 提供的免费NBA数据API。

### API限制

- 免费层限制：每分钟60次请求
- 支持的数据类型：Teams, Players, Games
- 需要注册获取API密钥

### 获取API密钥

1. 访问 [https://app.balldontlie.io/](https://app.balldontlie.io/)
2. 注册账号
3. 在仪表板中获取API密钥
4. 将密钥添加到 `.env` 文件

## 常见问题

### Q: 运行时报错 "NBA_API_KEY 环境变量未设置"

A: 请确保已创建 `.env` 文件并设置了正确的API密钥。可以运行 `cp .env.example .env` 创建配置文件。

### Q: 如何退出持续监控模式？

A: 按 `Ctrl+C` 即可退出。

### Q: 更新频率太慢/太快怎么办？

A: 使用 `--interval` 参数自定义更新间隔，例如 `nba-scores --interval 60` 设置60秒更新一次。

### Q: 支持查看历史比赛吗？

A: 支持，使用 `--date` 参数指定日期，例如 `nba-scores --date 2024-01-15 --once`。

### Q: 为什么有些比赛显示为 "未知客队/主队"？

A: 这可能是因为API返回的数据中缺少球队信息，或者球队ID无法匹配。

## 技术栈

- **运行时**: Node.js
- **HTTP客户端**: Axios
- **命令行解析**: Commander
- **终端美化**: Chalk, cli-table3
- **定时任务**: node-cron
- **环境变量**: dotenv
- **测试框架**: Jest
- **HTTP模拟**: nock

## 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开 Pull Request

## 许可证

本项目基于 MIT 许可证开源 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 致谢

- 感谢 [BallDontLie.io](https://app.balldontlie.io/) 提供免费的NBA数据API
- 感谢所有开源项目的贡献者

---

**提示**: 本工具仅供学习和个人使用，请遵守BallDontLie.io的API使用条款。