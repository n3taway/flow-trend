import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import type { UserProfile } from "@/lib/types";

interface UserCardProps {
  user: UserProfile;
  tweetCount: number;
  lastActive?: string;
}

export function UserCard({ user, tweetCount, lastActive }: UserCardProps) {
  return (
    <Card className="border-border/50 transition-colors hover:border-border">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={user.avatar} alt={user.displayName} />
            <AvatarFallback>
              {user.displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{user.displayName}</p>
            <p className="text-sm text-muted-foreground">@{user.username}</p>
            {user.bio && (
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {user.bio}
              </p>
            )}
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span>
                <strong className="text-foreground">
                  {user.followersCount.toLocaleString()}
                </strong>{" "}
                followers
              </span>
              <span>
                <strong className="text-foreground">{tweetCount}</strong> 已收录
              </span>
            </div>
            {lastActive && (
              <p className="mt-1 text-xs text-muted-foreground">
                最近活跃: {lastActive}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
