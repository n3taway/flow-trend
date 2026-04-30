import { notFound } from "next/navigation";
import { getAllUsernames, getUserData } from "@/lib/data";
import { UserCard } from "@/components/UserCard";
import { TweetCard } from "@/components/TweetCard";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

export const dynamicParams = false;

export function generateStaticParams() {
  const usernames = getAllUsernames();
  return usernames.map((username) => ({ username }));
}

interface PageProps {
  params: Promise<{ username: string }>;
}

export default async function UserPage({ params }: PageProps) {
  const { username } = await params;
  const userData = getUserData(username);

  if (!userData) {
    notFound();
  }

  const latestTweetDate = userData.tweets[0]?.createdAt;
  const lastActive = latestTweetDate
    ? formatDistanceToNow(new Date(latestTweetDate), {
        addSuffix: true,
        locale: zhCN,
      })
    : undefined;

  const tweetsByDate = new Map<string, typeof userData.tweets>();
  for (const tweet of userData.tweets) {
    const dateKey = new Date(tweet.createdAt).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const existing = tweetsByDate.get(dateKey) ?? [];
    existing.push(tweet);
    tweetsByDate.set(dateKey, existing);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <a
        href="/"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z" />
        </svg>
        返回全部动态
      </a>

      <UserCard
        user={userData.user}
        tweetCount={userData.tweets.length}
        lastActive={lastActive}
      />

      <div className="mt-6 space-y-6">
        {Array.from(tweetsByDate.entries()).map(([date, tweets]) => (
          <div key={date}>
            <div className="sticky top-16 z-10 mb-3 bg-background/80 py-1 backdrop-blur-sm">
              <h3 className="text-sm font-medium text-muted-foreground">
                {date}
                <span className="ml-2 text-xs">({tweets.length} 条)</span>
              </h3>
            </div>
            <div className="space-y-3">
              {tweets.map((tweet) => (
                <TweetCard
                  key={tweet.id}
                  tweet={tweet}
                  user={userData.user}
                  showUser={false}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {userData.tweets.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            暂无推文数据
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            等待 GitHub Actions 抓取数据后刷新页面
          </p>
        </div>
      )}
    </div>
  );
}
