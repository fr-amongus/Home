import React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface AvatarWithInitialsProps {
  name: string;
  className?: string;
  fallbackClassName?: string;
}

export function AvatarWithInitials({ name, className, fallbackClassName }: AvatarWithInitialsProps) {
  const getInitials = (name: string) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <Avatar className={className}>
      <AvatarFallback className={fallbackClassName}>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}
