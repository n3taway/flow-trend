import {
  TwitterApi,
  type TweetV2,
  type MediaObjectV2,
  type UserV2,
} from "twitter-api-v2";
import fs from "fs";
import path from "path";
import type {
  UserData,
  Tweet,
  TweetMedia,
  QuotedTweet,
  Config,
} from "../src/lib/types";

const BEARER_TOKEN = process.env.X_BEARER_TOKEN;
const DATA_DIR = path.join(process.cwd(), "data", "tweets");
const CONFIG_PATH = path.join(process.cwd(), "config.json");

const RATE_LIMIT_DELAY_MS = 2000;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadConfig(): Config {
  const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
  return JSON.parse(raw);
}

function loadUserData(username: string): UserData | null {
  const filePath = path.join(DATA_DIR, `${username}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function saveUserData(username: string, data: UserData) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, `${username}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function mapMedia(
  tweet: TweetV2,
  mediaMap: Map<string, MediaObjectV2>
): TweetMedia[] {
  const mediaKeys = tweet.attachments?.media_keys ?? [];
  return mediaKeys
    .map((key) => mediaMap.get(key))
    .filter((m): m is MediaObjectV2 => m !== undefined)
    .map((m) => ({
      type: (m.type ?? "photo") as TweetMedia["type"],
      url: m.url ?? m.preview_image_url ?? "",
      previewUrl: m.preview_image_url,
    }));
}

function buildQuotedTweet(
  quotedTweetId: string,
  tweetsMap: Map<string, TweetV2>,
  usersMap: Map<string, UserV2>
): QuotedTweet | null {
  const qt = tweetsMap.get(quotedTweetId);
  if (!qt) return null;

  const authorId = qt.author_id;
  const author = authorId ? usersMap.get(authorId) : undefined;

  return {
    id: qt.id,
    text: qt.text,
    createdAt: qt.created_at ?? new Date().toISOString(),
    authorUsername: author?.username ?? "unknown",
    authorDisplayName: author?.name ?? "Unknown",
    authorAvatar: author?.profile_image_url ?? "",
  };
}

function mapTweet(
  tweet: TweetV2,
  mediaMap: Map<string, MediaObjectV2>,
  tweetsMap: Map<string, TweetV2>,
  usersMap: Map<string, UserV2>
): Tweet {
  const metrics = tweet.public_metrics;
  const urls =
    tweet.entities?.urls?.map((u) => u.expanded_url ?? u.url).filter(Boolean) ??
    [];

  const quotedTweetId =
    tweet.referenced_tweets?.find((r) => r.type === "quoted")?.id ?? null;

  return {
    id: tweet.id,
    text: tweet.text,
    createdAt: tweet.created_at ?? new Date().toISOString(),
    likes: metrics?.like_count ?? 0,
    retweets: metrics?.retweet_count ?? 0,
    replies: metrics?.reply_count ?? 0,
    quotes: metrics?.quote_count ?? 0,
    impressions: (metrics as unknown as Record<string, number>)?.impression_count ?? 0,
    media: mapMedia(tweet, mediaMap),
    urls: urls as string[],
    isRetweet: tweet.text.startsWith("RT @"),
    quotedTweetId,
    quotedTweet: quotedTweetId
      ? buildQuotedTweet(quotedTweetId, tweetsMap, usersMap)
      : null,
  };
}

function mergeTweets(existing: Tweet[], incoming: Tweet[]): Tweet[] {
  const map = new Map<string, Tweet>();

  for (const t of existing) map.set(t.id, t);
  for (const t of incoming) map.set(t.id, t);

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

async function fetchUserTweets(
  client: TwitterApi,
  username: string,
  config: Config
): Promise<void> {
  console.log(`\n--- Fetching tweets for @${username} ---`);

  try {
    const userResult = await client.v2.userByUsername(username, {
      "user.fields": [
        "profile_image_url",
        "description",
        "public_metrics",
        "name",
      ],
    });

    if (!userResult.data) {
      console.error(`  User @${username} not found, skipping.`);
      return;
    }

    const userData = userResult.data;
    const userMetrics = userData.public_metrics;

    const profile = {
      id: userData.id,
      username: userData.username,
      displayName: userData.name,
      avatar: userData.profile_image_url ?? "",
      bio: userData.description ?? "",
      followersCount: userMetrics?.followers_count ?? 0,
      followingCount: userMetrics?.following_count ?? 0,
      tweetCount: userMetrics?.tweet_count ?? 0,
    };

    const existingData = loadUserData(username);
    const sinceId = existingData?.lastTweetId ?? undefined;

    const exclude: ("replies" | "retweets")[] = [];
    if (config.settings.excludeReplies) exclude.push("replies");
    if (config.settings.excludeRetweets) exclude.push("retweets");

    const timelineOptions: Record<string, unknown> = {
      max_results: config.settings.maxTweetsPerUser,
      "tweet.fields": [
        "created_at",
        "public_metrics",
        "attachments",
        "entities",
        "referenced_tweets",
        "author_id",
      ],
      "media.fields": ["url", "preview_image_url", "type"],
      "user.fields": ["username", "name", "profile_image_url"],
      expansions: [
        "attachments.media_keys",
        "referenced_tweets.id",
        "referenced_tweets.id.author_id",
      ],
      ...(exclude.length > 0 ? { exclude } : {}),
      ...(sinceId ? { since_id: sinceId } : {}),
    };

    const timeline = await client.v2.userTimeline(
      userData.id,
      timelineOptions as Parameters<typeof client.v2.userTimeline>[1]
    );

    const mediaMap = new Map<string, MediaObjectV2>();
    if (timeline.includes?.media) {
      for (const m of timeline.includes.media) {
        if (m.media_key) mediaMap.set(m.media_key, m);
      }
    }

    const tweetsMap = new Map<string, TweetV2>();
    if (timeline.includes?.tweets) {
      for (const t of timeline.includes.tweets) {
        tweetsMap.set(t.id, t);
      }
    }

    const usersMap = new Map<string, UserV2>();
    if (timeline.includes?.users) {
      for (const u of timeline.includes.users) {
        usersMap.set(u.id, u);
      }
    }

    const newTweets = (timeline.data?.data ?? []).map((t) =>
      mapTweet(t, mediaMap, tweetsMap, usersMap)
    );

    console.log(`  Found ${newTweets.length} new tweet(s).`);

    const mergedTweets = mergeTweets(existingData?.tweets ?? [], newTweets);
    const latestTweetId =
      mergedTweets.length > 0 ? mergedTweets[0].id : sinceId ?? null;

    const result: UserData = {
      user: profile,
      tweets: mergedTweets,
      lastTweetId: latestTweetId,
      lastFetchedAt: new Date().toISOString(),
    };

    saveUserData(username, result);
    console.log(
      `  Saved ${mergedTweets.length} total tweet(s) for @${username}.`
    );
  } catch (error: unknown) {
    const err = error as { code?: number; data?: unknown; message?: string };
    if (err.code === 429) {
      console.error(`  Rate limited for @${username}. Skipping.`);
    } else if (err.code === 403) {
      console.error(`  Forbidden for @${username}. Check API permissions.`);
    } else {
      console.error(`  Error fetching @${username}:`, err.message ?? err);
    }
  }
}

async function main() {
  if (!BEARER_TOKEN) {
    console.error(
      "Error: X_BEARER_TOKEN environment variable is not set."
    );
    process.exit(1);
  }

  const client = new TwitterApi(BEARER_TOKEN);
  const config = loadConfig();

  console.log(
    `Starting tweet fetch for ${config.users.length} user(s) at ${new Date().toISOString()}`
  );

  for (const username of config.users) {
    await fetchUserTweets(client, username, config);
    await sleep(RATE_LIMIT_DELAY_MS);
  }

  console.log("\nDone!");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
