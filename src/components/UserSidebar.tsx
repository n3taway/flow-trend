"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { UserData } from "@/lib/types";

interface UserSidebarProps {
  usersData: UserData[];
  selectedUser: string | null;
  onSelectUser: (username: string | null) => void;
}

export function UserSidebar({
  usersData,
  selectedUser,
  onSelectUser,
}: UserSidebarProps) {
  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-muted-foreground">
          追踪用户
        </h2>
        {selectedUser && (
          <button
            onClick={() => onSelectUser(null)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            显示全部
          </button>
        )}
      </div>
      <ScrollArea className="h-auto max-h-[calc(100vh-200px)]">
        <div className="space-y-1">
          {usersData.map((userData) => {
            const isActive = selectedUser === userData.user.username;
            const latestTweet = userData.tweets[0];
            return (
              <button
                key={userData.user.username}
                onClick={() =>
                  onSelectUser(
                    isActive ? null : userData.user.username
                  )
                }
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/50"
                )}
              >
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage
                    src={userData.user.avatar}
                    alt={userData.user.displayName}
                  />
                  <AvatarFallback className="text-xs">
                    {userData.user.displayName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {userData.user.displayName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {latestTweet
                      ? latestTweet.text.slice(0, 50)
                      : "暂无推文"}
                  </p>
                </div>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {userData.tweets.length}
                </span>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
