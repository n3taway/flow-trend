# X 关注用户动态追踪与可视化系统

## 整体架构

```mermaid
flowchart LR
    subgraph githubActions [GitHub Actions]
        Cron["定时任务\n每天0点"]
        Script["fetch-tweets.ts\ntwitter-api-v2"]
    end
    subgraph repo [GitHub Repo]
        Config["config.json\n关注用户列表"]
        Data["data/tweets/\n{username}.json"]
    end
    subgraph vercel [Vercel]
        NextJS["Next.js App\n静态生成"]
        UI["可视化页面"]
    end

    Cron --> Script
    Config --> Script
    Script -->|"since_id 增量更新"| Data
    Data -->|"push 触发部署"| NextJS
    NextJS --> UI
```

## 数据获取方案

使用 X 官方 API v2 + [twitter-api-v2](https://www.npmjs.com/package/twitter-api-v2) npm 包（强类型 TypeScript 客户端，v1.29.0）。

### 认证方式

使用 **Bearer Token**（App-Only Auth），仅需只读权限，适合读取公开用户推文。

在 [X Developer Portal](https://developer.x.com/en/portal/dashboard) 创建 App 后获取 Bearer Token。

### 核心 API 调用

```typescript
import { TwitterApi } from 'twitter-api-v2';

const client = new TwitterApi('BEARER_TOKEN');
const readOnly = client.readOnly;

// 1. 通过用户名获取用户 ID
const user = await readOnly.v2.userByUsername('elonmusk', {
  'user.fields': ['profile_image_url', 'description', 'public_metrics'],
});

// 2. 获取用户推文时间线（支持 since_id 增量拉取）
const timeline = await readOnly.v2.userTimeline(user.data.id, {
  exclude: ['replies'],
  since_id: '上次最新的推文ID',
  max_results: 100,
  'tweet.fields': ['created_at', 'public_metrics', 'attachments', 'entities'],
  'media.fields': ['url', 'preview_image_url', 'type'],
  expansions: ['attachments.media_keys', 'referenced_tweets.id', 'referenced_tweets.id.author_id'],
});
```

### API 用量估算（每天 0 点获取一次）

- 每个用户 = 1 次 `userByUsername` + 1 次 `userTimeline` = **2 次 API 调用**
- 10 个用户 = **20 次/天，600 次/月**
- 推文读取量：10 用户 x ~5 条新推文/天 = **~50 条/天，~1,500 条/月**
- **Free 层级（1,500 条/月）刚好可用**，Basic 层级（10,000 条/月）非常充裕

### GitHub Repo Secrets 配置

- `X_BEARER_TOKEN` - X API Bearer Token（在 Developer Portal 获取）

## 项目目录结构

```
flow-trend/
├── .github/
│   └── workflows/
│       └── fetch-tweets.yml       # GitHub Actions 定时任务
├── scripts/
│   ├── fetch-tweets.ts            # 数据抓取脚本
│   └── tsconfig.json              # 脚本专用 TS 配置
├── data/
│   └── tweets/
│       ├── user_a.json            # 每个用户一个文件
│       └── user_b.json
├── docs/
│   └── PLAN.md                    # 本文件：项目执行计划
├── src/
│   ├── app/
│   │   ├── layout.tsx             # 全局布局
│   │   ├── page.tsx               # 首页：全部用户动态时间线
│   │   └── user/
│   │       └── [username]/
│   │           └── page.tsx       # 单个用户动态页
│   ├── components/
│   │   ├── UserCard.tsx           # 用户信息卡片
│   │   ├── TweetCard.tsx          # 推文卡片（含引用推文展示 + X 原链接图标）
│   │   ├── Timeline.tsx           # 时间线组件
│   │   ├── UserSidebar.tsx        # 用户列表侧边栏
│   │   └── StatsOverview.tsx      # 统计概览
│   ├── lib/
│   │   ├── types.ts               # 类型定义（含 QuotedTweet）
│   │   └── data.ts                # 数据加载工具
│   └── styles/
│       └── globals.css            # 全局样式 (Tailwind)
├── config.json                    # 关注用户列表配置
├── package.json
├── next.config.ts
└── tsconfig.json
```

## 数据存储格式

每个用户一个 JSON 文件 `data/tweets/{username}.json`：

```json
{
  "user": {
    "id": "123456",
    "username": "elonmusk",
    "displayName": "Elon Musk",
    "avatar": "https://pbs.twimg.com/...",
    "bio": "...",
    "followersCount": 100000,
    "followingCount": 500,
    "tweetCount": 52000
  },
  "tweets": [
    {
      "id": "1234567890",
      "text": "Hello world",
      "createdAt": "2026-03-04T10:00:00.000Z",
      "likes": 1234,
      "retweets": 567,
      "replies": 89,
      "quotes": 23,
      "impressions": 45000,
      "isRetweet": false,
      "media": [
        { "type": "photo", "url": "https://..." }
      ],
      "urls": ["https://..."],
      "quotedTweetId": null,
      "quotedTweet": null
    },
    {
      "id": "1234567891",
      "text": "This is amazing!",
      "createdAt": "2026-03-04T11:00:00.000Z",
      "likes": 500,
      "retweets": 100,
      "replies": 20,
      "quotes": 5,
      "impressions": 12000,
      "isRetweet": false,
      "media": [],
      "urls": [],
      "quotedTweetId": "1234567890",
      "quotedTweet": {
        "id": "1234567890",
        "text": "Original tweet content...",
        "createdAt": "2026-03-04T10:00:00.000Z",
        "authorUsername": "someuser",
        "authorDisplayName": "Some User",
        "authorAvatar": "https://pbs.twimg.com/..."
      }
    }
  ],
  "lastTweetId": "1234567891",
  "lastFetchedAt": "2026-03-05T00:00:00.000Z"
}
```

## 增量更新逻辑

`scripts/fetch-tweets.ts` 核心逻辑：

```mermaid
flowchart TD
    A["读取 config.json\n获取用户列表"] --> B["初始化 TwitterApi\nBearer Token"]
    B --> C{"遍历每个用户"}
    C --> D["读取 data/tweets/{username}.json\n获取 lastTweetId"]
    D --> E["userByUsername 获取用户信息"]
    E --> F{"lastTweetId 存在?"}
    F -->|"是"| G["userTimeline(since_id)\n只获取新推文"]
    F -->|"否（首次）"| H["userTimeline(max_results:100)\n获取最近推文"]
    G --> I["合并：新推文 + 已有推文\n按 ID 去重，按时间倒序"]
    H --> I
    I --> J["更新 lastTweetId\n写回 JSON"]
    J --> C
```

1. 从 `config.json` 读取关注用户列表
2. 使用 Bearer Token 初始化 `TwitterApi` 客户端
3. 对每个用户：
   - 读取已有的 `data/tweets/{username}.json`（若不存在则初始化）
   - 调用 `userByUsername()` 获取/更新用户 profile 信息
   - 从已有数据中取出 `lastTweetId`（最新一条推文的 ID）
   - 调用 `userTimeline(userId, { since_id: lastTweetId })` 仅获取新推文
   - 首次获取时不传 `since_id`，拉取最近 100 条
   - 用 tweet ID 去重合并（Map），按时间倒序排序
   - 更新 `lastTweetId` 和 `lastFetchedAt`
   - 写回 JSON 文件
4. 由 Actions workflow 自动 commit & push（仅在有变更时）

## GitHub Actions 配置

```yaml
name: Fetch Tweets
on:
  schedule:
    - cron: '0 16 * * *'  # UTC 16:00 = 北京时间 0:00
  workflow_dispatch:        # 支持手动触发
jobs:
  fetch:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - name: Fetch tweets
        env:
          X_BEARER_TOKEN: ${{ secrets.X_BEARER_TOKEN }}
        run: npx tsx scripts/fetch-tweets.ts
      - name: Commit and push
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add data/
          git diff --staged --quiet || git commit -m "chore: update tweets data $(date -u +%Y-%m-%d)"
          git push
```

## 前端可视化 (Next.js + Tailwind CSS)

### 技术栈

- **Next.js 16 (App Router)** - React 框架，配合 Vercel 无缝部署
- **Tailwind CSS v4** - 原子化 CSS 快速构建 UI
- **shadcn/ui** - 高质量 UI 组件库
- **date-fns** - 日期格式化

### 页面设计

**首页 (`/`)**：
- 顶部：统计概览（总用户数、总推文数、今日新增、总获赞）
- 左侧：用户列表侧边栏（头像 + 名称 + 最新推文预览）
- 主区域：混合时间线，按时间倒序展示所有用户的推文
- 支持按用户筛选（桌面端侧边栏 / 移动端横向滚动标签）

**用户页 (`/user/[username]`)**：
- 用户详情卡片（头像、bio、关注数等）
- 该用户的推文时间线，按日期分组展示
- 每条推文右上角有 X 原始链接图标
- 引用推文（Quote Tweet）以嵌套卡片形式展示

### 数据加载方式

Next.js 在构建时从 `data/tweets/*.json` 读取数据（静态生成）。GitHub Actions 每次 push 数据变更后，Vercel 自动重新构建部署，确保页面始终展示最新数据。

## 实施进度

- [x] 初始化项目：Next.js + Tailwind CSS + shadcn/ui + 依赖安装
- [x] 定义类型和配置：config.json、lib/types.ts、lib/data.ts
- [x] 编写数据抓取脚本：scripts/fetch-tweets.ts（含引用推文获取）
- [x] 配置 GitHub Actions workflow
- [x] 构建前端布局和组件（含 X 原链接图标 + 引用推文展示）
- [x] 实现页面：首页 + 用户详情页
- [x] 配置 Vercel 部署（next.config.ts）

## 注意事项与风险

- **API 配额**：Free 层级 1,500 条/月，关注用户控制在 10 个以内；超出需升级 Basic（$100/月）
- **速率限制**：Free 层级 user timeline 端点每 15 分钟 1 次请求；每天 0 点集中调用时需加延时（每个用户间隔 1-2 秒）
- **Bearer Token 安全**：仅存在 GitHub Secrets 中，不要提交到代码仓库
- **GitHub Actions 限制**：公开仓库免费无限制；私有仓库每月 2000 分钟（每天一次完全够用）
- **数据体量**：长期运行后 JSON 文件会增大，可考虑定期归档旧数据（如只保留最近 90 天）
- **错误处理**：脚本需处理 API 429（限流）和 403（权限不足）等错误，失败不影响其他用户的获取
