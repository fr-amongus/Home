import { Link } from "wouter";
import { SearchIcon, BellIcon, Home, ChevronDown } from "lucide-react";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function NavigationBar() {
  const { user, logoutMutation } = useAuth();

  return (
    <nav className="bg-white shadow-md p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-3">
          {/* Logo Home officiel - visage minimaliste */}
          <div className="w-10 h-10 bg-white border-2 border-gray-300 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 relative">
              {/* Yeux */}
              <div className="absolute top-2 left-1.5 w-1 h-1 bg-black rounded-full"></div>
              <div className="absolute top-2 right-1.5 w-1 h-1 bg-black rounded-full"></div>
              {/* Sourire */}
              <div className="absolute bottom-2 left-2 w-4 h-1 border-b-2 border-black rounded-b-full"></div>
            </div>
          </div>
          <div>
            <span className="font-bold text-xl text-[#333333]">home.wiiu.com</span>
            <div className="text-xs text-gray-500">Compte unique pour tout l'écosystème</div>
          </div>
        </div>
        
        <div className="hidden md:flex space-x-6">
          <Link href="/" className="text-[#333333] hover:text-primary transition-colors">Accueil</Link>
          
          {/* Menu déroulant pour les applications principales */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-[#333333] hover:text-primary transition-colors p-0 h-auto font-normal">
                Applications
                <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link href="/riiverse" className="flex items-center">
                  <div className="w-4 h-4 bg-red-600 rounded mr-2"></div>
                  Riiverse
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/tvii" className="flex items-center">
                  <div className="w-4 h-4 bg-purple-600 rounded mr-2"></div>
                  TVii+
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/discord" className="flex items-center">
                  <div className="w-4 h-4 bg-indigo-600 rounded mr-2"></div>
                  Discord
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Menu déroulant pour les consoles */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-[#333333] hover:text-primary transition-colors p-0 h-auto font-normal">
                Consoles
                <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link href="/wiiu" className="flex items-center">
                  <div className="w-4 h-4 bg-blue-600 rounded mr-2"></div>
                  Nintendo Wii U
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/3ds" className="flex items-center">
                  <div className="w-4 h-4 bg-cyan-600 rounded mr-2"></div>
                  Nintendo 3DS
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/wii" className="flex items-center">
                  <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                  Nintendo Wii
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
