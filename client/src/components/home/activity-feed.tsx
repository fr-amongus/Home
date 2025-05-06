import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useQuery } from "@tanstack/react-query";

type Activity = {
  id: number;
  userId: number;
  username: string;
  type: string;
  content: string;
  targetName?: string;
  createdAt: string;
};

export function ActivityFeed() {
  const { data: activities, isLoading, error } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  if (error) {
    return (
      <Card className="nintendo-card p-6 mt-8">
        <CardContent className="p-0">
          <h2 className="text-2xl font-bold text-[#333333] mb-4">Recent Activity</h2>
          <div className="text-red-500">Failed to load activities. Please try again later.</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="nintendo-card p-6 mt-8">
      <CardContent className="p-0">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">Recent Activity</h2>
        <div className="divide-y">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="py-4 flex">
                <div className="mr-4">
                  <Skeleton className="w-10 h-10 rounded-full" />
                </div>
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))
          ) : activities && activities.length > 0 ? (
            activities.map((activity) => (
              <div key={activity.id} className="py-4 flex">
                <div className="mr-4">
                  <AvatarWithInitials
                    name={activity.username}
                    className="w-10 h-10"
                    fallbackClassName="bg-gray-200 text-gray-700"
                  />
                </div>
                <div>
                  <p className="text-gray-800">
                    <span className="font-bold">{activity.username}</span>
                    {activity.type === 'post' && ` posted in `}
                    {activity.type === 'watch' && ` started watching `}
                    {activity.type === 'warning' && ` received a warning from `}
                    {activity.targetName && (
                      <span className={`${activity.type === 'post' ? 'text-primary' : activity.type === 'watch' ? 'text-secondary' : activity.type === 'warning' ? 'text-primary' : ''}`}>
                        {activity.targetName}
                      </span>
                    )}
                  </p>
                  {activity.content && <p className="text-gray-600 text-sm">{activity.content}</p>}
                  <div className="text-gray-500 text-xs mt-1">{getTimeAgo(activity.createdAt)}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-4 text-center text-gray-500">No recent activity</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
