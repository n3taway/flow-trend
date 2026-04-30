import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { Tweet, UserProfile } from "@/lib/types";

interface TweetCardProps {
  tweet: Tweet;
  user: UserProfile;
  showUser?: boolean;
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function TweetCard({ tweet, user, showUser = true }: TweetCardProps) {
  const timeAgo = formatDistanceToNow(new Date(tweet.createdAt), {
    addSuffix: true,
    locale: zhCN,
  });

  const tweetUrl = `https://x.com/${user.username}/status/${tweet.id}`;

  return (
    <Card className="border-border/50 transition-colors hover:border-border">
      <CardContent className="p-4">
        {showUser && (
          <div className="mb-3 flex items-center gap-2">
            <a href={`/user/${user.username}`}>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} alt={user.displayName} />
                <AvatarFallback>
                  {user.displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </a>
            <div className="min-w-0 flex-1">
              <a
                href={`/user/${user.username}`}
                className="truncate text-sm font-semibold hover:underline"
              >
                {user.displayName}
              </a>
              <span className="ml-1 text-sm text-muted-foreground">
                @{user.username}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {tweet.isRetweet && (
                <Badge variant="secondary" className="text-xs">
                  RT
                </Badge>
              )}
              <a
                href={tweetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                {timeAgo}
              </a>
              <a
                href={tweetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition-colors hover:text-foreground"
                title="在 X 上查看原文"
              >
                <XIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        {!showUser && (
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {tweet.isRetweet && (
                <Badge variant="secondary" className="text-xs">
                  RT
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <a
                href={tweetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                {timeAgo}
              </a>
              <a
                href={tweetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition-colors hover:text-foreground"
                title="在 X 上查看原文"
              >
                <XIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {tweet.text}
        </p>

        {tweet.quotedTweet && (
          <div className="mt-3 rounded-lg border border-border/50 p-3">
            <div className="mb-1.5 flex items-center gap-2">
              <Avatar className="h-5 w-5">
                <AvatarImage
                  src={tweet.quotedTweet.authorAvatar}
                  alt={tweet.quotedTweet.authorDisplayName}
                />
                <AvatarFallback className="text-[10px]">
                  {tweet.quotedTweet.authorDisplayName
                    .slice(0, 2)
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-semibold">
                {tweet.quotedTweet.authorDisplayName}
              </span>
              <span className="text-xs text-muted-foreground">
                @{tweet.quotedTweet.authorUsername}
              </span>
              <a
                href={`https://x.com/${tweet.quotedTweet.authorUsername}/status/${tweet.quotedTweet.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-muted-foreground transition-colors hover:text-foreground"
                title="查看原始推文"
              >
                <XIcon className="h-3 w-3" />
              </a>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {tweet.quotedTweet.text}
            </p>
          </div>
        )}

        {tweet.media.length > 0 && (
          <div
            className={`mt-3 grid gap-2 ${
              tweet.media.length === 1
                ? "grid-cols-1"
                : tweet.media.length <= 4
                  ? "grid-cols-2"
                  : "grid-cols-3"
            }`}
          >
            {tweet.media.map((m, i) => (
              <div
                key={i}
                className="relative overflow-hidden rounded-lg border border-border/50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.url || m.previewUrl}
                  alt=""
                  className="h-auto w-full object-cover"
                  loading="lazy"
                />
                {m.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <svg
                      viewBox="0 0 24 24"
                      fill="white"
                      className="h-10 w-10 opacity-80"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 flex gap-5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1" title="回复">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.25-.893 4.39-2.501 5.97l-4.72 4.633a.751.751 0 0 1-1.28-.53v-3.96h-3.994C5.335 16.242 1.751 13.496 1.751 10z" />
            </svg>
            {tweet.replies > 0 && tweet.replies}
          </span>
          <span className="flex items-center gap-1" title="转推">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z" />
            </svg>
            {tweet.retweets > 0 && tweet.retweets}
          </span>
          <span className="flex items-center gap-1" title="喜欢">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91z" />
            </svg>
            {tweet.likes > 0 && tweet.likes.toLocaleString()}
          </span>
          {tweet.impressions > 0 && (
            <span className="flex items-center gap-1" title="浏览">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                <path d="M8.75 21V3h2v18h-2zM18.75 21V8.5h2V21h-2zM13.75 21v-6h2v6h-2zM3.75 21v-3h2v3h-2z" />
              </svg>
              {tweet.impressions.toLocaleString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
