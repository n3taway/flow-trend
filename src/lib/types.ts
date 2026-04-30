export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  followersCount: number;
  followingCount: number;
  tweetCount: number;
}

export interface TweetMedia {
  type: "photo" | "video" | "animated_gif";
  url: string;
  previewUrl?: string;
}

export interface QuotedTweet {
  id: string;
  text: string;
  createdAt: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
}

export interface Tweet {
  id: string;
  text: string;
  createdAt: string;
  likes: number;
  retweets: number;
  replies: number;
  quotes: number;
  impressions: number;
  media: TweetMedia[];
  urls: string[];
  isRetweet: boolean;
  quotedTweetId: string | null;
  quotedTweet: QuotedTweet | null;
}

export interface UserData {
  user: UserProfile;
  tweets: Tweet[];
  lastTweetId: string | null;
  lastFetchedAt: string;
}

export interface Config {
  users: string[];
  settings: {
    maxTweetsPerUser: number;
    excludeReplies: boolean;
    excludeRetweets: boolean;
  };
}
