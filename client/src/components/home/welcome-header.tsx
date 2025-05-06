import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";

export function WelcomeHeader() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }));
    };

    updateDateTime();
    const timer = setInterval(updateDateTime, 60000);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <Card className="nintendo-card p-6 mb-8">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#333333] mb-2">Welcome back, {user?.username}!</h1>
            <p className="text-gray-600">What would you like to do today?</p>
          </div>
          <div className="mt-4 md:mt-0 text-right">
            <p className="text-xl font-medium text-[#333333]">{currentTime}</p>
            <p className="text-gray-500">{currentDate}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
