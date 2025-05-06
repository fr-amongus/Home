import { Link } from "wouter";
import { SearchIcon, BellIcon, Home } from "lucide-react";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function NavigationBar() {
  const { user, logoutMutation } = useAuth();

  return (
    <nav className="bg-white shadow-md p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Home className="text-primary text-2xl" />
          <span className="font-bold text-xl text-[#333333]">home.wiiu.com</span>
        </div>
        
        <div className="hidden md:flex space-x-6">
          <Link href="/" className="text-[#333333] hover:text-primary transition-colors">Home</Link>
          <Link href="/riiverse" className="text-[#333333] hover:text-primary transition-colors">Riiverse</Link>
          <Link href="/tvii" className="text-[#333333] hover:text-primary transition-colors">TVii+</Link>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="text-[#333333] hover:text-primary transition-colors">
            <SearchIcon className="text-lg" />
          </button>
          <button className="text-[#333333] hover:text-primary transition-colors">
            <BellIcon className="text-lg" />
          </button>
          <div className="flex items-center space-x-2">
            <AvatarWithInitials 
              name={user?.username || "User"} 
              className="w-8 h-8"
              fallbackClassName="bg-secondary text-white" 
            />
            <span className="font-medium text-[#333333]">{user?.username}</span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
