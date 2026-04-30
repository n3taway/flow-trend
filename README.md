# Flow Trend

Track and visualize tweets from your favorite X (Twitter) users. Powered by GitHub Actions + Next.js + Vercel.

## How it works

1. **GitHub Actions** runs daily at 00:00 (Beijing time), fetching latest tweets via X API v2
2. New tweets are merged into `data/tweets/{username}.json` (incremental updates using `since_id`)
3. Changes are committed and pushed, triggering a **Vercel** rebuild
4. The **Next.js** frontend visualizes all tracked users' tweets in a timeline

## Setup

### 1. X API Bearer Token

1. Go to [X Developer Portal](https://developer.x.com/en/portal/dashboard)
2. Create a new App and get the **Bearer Token**
3. Add it as a GitHub repository secret: `X_BEARER_TOKEN`

### 2. Configure tracked users

Edit `config.json` to add/remove usernames:

```json
{
  "users": ["elonmusk", "OpenAI", "veraborner"],
  "settings": {
    "maxTweetsPerUser": 100,
    "excludeReplies": true,
    "excludeRetweets": false
  }
}
```

### 3. Deploy to Vercel

1. Push the repo to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Deploy — no extra configuration needed

### 4. Manual trigger

You can manually trigger the data fetch from the GitHub Actions tab using "Run workflow".

## Development

```bash
npm install
npm run dev
```

## Tech Stack

- **Next.js 16** (App Router)
- **Tailwind CSS v4** + **shadcn/ui**
- **twitter-api-v2** (X API v2 client)
- **GitHub Actions** (scheduled data fetching)
- **Vercel** (deployment)
