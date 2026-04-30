import { Card, CardContent } from "@/components/ui/card";
import type { UserData } from "@/lib/types";

interface StatsOverviewProps {
  usersData: UserData[];
}

export function StatsOverview({ usersData }: StatsOverviewProps) {
  const totalUsers = usersData.length;
  const totalTweets = usersData.reduce((sum, u) => sum + u.tweets.length, 0);

  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const todayTweets = usersData.reduce(
    (sum, u) =>
      sum +
      u.tweets.filter((t) => new Date(t.createdAt) >= oneDayAgo).length,
    0
  );

  const totalLikes = usersData.reduce(
    (sum, u) => sum + u.tweets.reduce((s, t) => s + t.likes, 0),
    0
  );

  const stats = [
    { label: "追踪用户", value: totalUsers },
    { label: "总推文数", value: totalTweets.toLocaleString() },
    { label: "24h 新增", value: todayTweets },
    { label: "总获赞", value: totalLikes.toLocaleString() },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border/50">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {stat.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
