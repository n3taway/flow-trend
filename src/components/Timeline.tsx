"use client";

import { useState, useMemo } from "react";
import { TweetCard } from "@/components/TweetCard";
import { UserSidebar } from "@/components/UserSidebar";
import { StatsOverview } from "@/components/StatsOverview";
import type { UserData, Tweet, UserProfile } from "@/lib/types";

interface TimelineProps {
  usersData: UserData[];
}

interface TweetWithUser {
  tweet: Tweet;
  user: UserProfile;
}

export function Timeline({ usersData }: TimelineProps) {
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const allTweets = useMemo<TweetWithUser[]>(() => {
    const source = selectedUser
      ? usersData.filter((u) => u.user.username === selectedUser)
      : usersData;

    const tweets: TweetWithUser[] = [];
    for (const userData of source) {
      for (const tweet of userData.tweets) {
        tweets.push({ tweet, user: userData.user });
      }
    }

    tweets.sort(
      (a, b) =>
        new Date(b.tweet.createdAt).getTime() -
        new Date(a.tweet.createdAt).getTime()
    );

    return tweets;
  }, [usersData, selectedUser]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <StatsOverview usersData={usersData} />

      <div className="mt-6 flex gap-6">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-20">
            <UserSidebar
              usersData={usersData}
              selectedUser={selectedUser}
              onSelectUser={setSelectedUser}
            />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {selectedUser ? `@${selectedUser}` : "全部动态"}
            </h2>
            <span className="text-sm text-muted-foreground">
              {allTweets.length} 条推文
            </span>
          </div>

          {/* Mobile user filter */}
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            <button
              onClick={() => setSelectedUser(null)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                !selectedUser
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary"
              }`}
            >
              全部
            </button>
            {usersData.map((u) => (
              <button
                key={u.user.username}
                onClick={() => setSelectedUser(u.user.username)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                  selectedUser === u.user.username
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary"
                }`}
              >
                @{u.user.username}
              </button>
            ))}
          </div>

          {allTweets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-lg font-medium text-muted-foreground">
                暂无推文数据
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                等待 GitHub Actions 抓取数据后刷新页面
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {allTweets.map(({ tweet, user }) => (
                <TweetCard key={tweet.id} tweet={tweet} user={user} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
