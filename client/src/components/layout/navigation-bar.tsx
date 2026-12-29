import { Link } from "wouter";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon, BellIcon, Home, ChevronDown, Palette, LayoutDashboard, AppWindow, Download } from "lucide-react";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { recordAppRoute } from "@/lib/app-usage";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function NavigationBar() {
  const { user, logoutMutation } = useAuth();
  const { currentTheme } = useTheme();
  const isAdmin = user?.role === "admin";
  const [location] = useLocation();
  const { data: installedApps = [] } = useQuery<Array<{ slug: string; name: string }>>({
    queryKey: ["/api/apps"],
    staleTime: 30_000,
  });

  useEffect(() => {
    recordAppRoute(location);
  }, [location]);

  return (
    <nav className="bg-white shadow-md p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center shadow-md">
            <Home className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-xl text-[#333333]">home.wiiu.com</span>
            <div className="text-xs text-gray-500">Compte unique pour tout l'écosystème</div>
          </div>
        </Link>

        <div className="hidden md:flex space-x-6">
          <Link href="/" className="text-[#333333] hover:text-primary transition-colors">Accueil</Link>

          {/* Menu Applications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-[#333333] hover:text-primary transition-colors p-0 h-auto font-normal">
                Applications
                <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 max-h-[calc(100vh-6rem)] overflow-y-auto overscroll-contain">
              <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wide">Téléchargements</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/downloads" className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-primary" />Team Fr Compilator
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wide">Social & Médias</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/riiverse" className="flex items-center">
                  <div className="w-3 h-3 bg-red-600 rounded-sm mr-2"></div>Riiverse
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/tvii" className="flex items-center">
                  <div className="w-3 h-3 bg-purple-600 rounded-sm mr-2"></div>TVii+
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-chat-x" className="flex items-center">
                  <div className="w-3 h-3 bg-cyan-500 rounded-sm mr-2"></div>Home Chat X
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/discord" className="flex items-center">
                  <div className="w-3 h-3 bg-indigo-600 rounded-sm mr-2"></div>Discord
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
               {installedApps.length > 0 && (
                 <>
                   <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wide">Intégrations</DropdownMenuLabel>
                   {installedApps.map((installedApp) => (
                     <DropdownMenuItem key={installedApp.slug} asChild>
                       <Link href={`/apps/${installedApp.slug}`} className="flex items-center gap-2">
                         <AppWindow className="h-3.5 w-3.5 text-primary" />{installedApp.name}
                       </Link>
                     </DropdownMenuItem>
                   ))}
                   <DropdownMenuSeparator />
                 </>
               )}
              <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wide">Outils</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/home-mail" className="flex items-center">
                  <div className="w-3 h-3 bg-blue-600 rounded-sm mr-2"></div>Home Mail
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-news" className="flex items-center">
                  <div className="w-3 h-3 bg-green-600 rounded-sm mr-2"></div>Home News
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-weather" className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-sm mr-2"></div>Home Weather
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-gpt" className="flex items-center">
                  <div className="w-3 h-3 bg-orange-600 rounded-sm mr-2"></div>Home-GPT
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-backup" className="flex items-center">
                  <div className="w-3 h-3 bg-indigo-600 rounded-sm mr-2"></div>Home Backup
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-sensor" className="flex items-center">
                  <div className="w-3 h-3 bg-teal-600 rounded-sm mr-2"></div>Home Sensor
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/home-tester" className="flex items-center">
                  <div className="w-3 h-3 bg-pink-600 rounded-sm mr-2"></div>Home Tester
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wide">Jeux & Divertissement</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/radio-u" className="flex items-center">
                  <div className="w-3 h-3 bg-red-700 rounded-sm mr-2"></div>Radio U
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/3d-radio-s" className="flex items-center">
                  <div className="w-3 h-3 bg-red-600 rounded-sm mr-2"></div>3D Radio S
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/mii-moto" className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-600 rounded-sm mr-2"></div>Mii Moto
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/degats-zone" className="flex items-center">
                  <div className="w-3 h-3 bg-rose-700 rounded-sm mr-2"></div>Dégâts de zone
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/ur-trophy" className="flex items-center">
                  <div className="w-3 h-3 bg-amber-600 rounded-sm mr-2"></div>Ur Trophy
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/3dscore" className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-600 rounded-sm mr-2"></div>3DScore
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/give-mii-real-youtube" className="flex items-center">
                  <div className="w-3 h-3 bg-red-600 rounded-sm mr-2"></div>Give Mii The Real YouTube
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/option-plus" className="flex items-center">
                  <div className="w-3 h-3 bg-slate-600 rounded-sm mr-2"></div>Option+
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin: Thèmes */}
          {isAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-[#333333] hover:text-primary transition-colors p-0 h-auto font-normal gap-1">
                  <Palette className="w-4 h-4" />
                  Thèmes
                  <span className="ml-0.5 text-[10px] bg-primary text-primary-foreground rounded px-1 py-0.5 font-bold leading-none">Admin</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-52">
                <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wide">Apparence du site</DropdownMenuLabel>
                <DropdownMenuItem asChild>
                  <Link href="/admin" className="flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-primary" />
                    Tableau de bord
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/theme" className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-primary" />
                    Gestionnaire de thèmes
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5">
                  <p className="text-xs text-muted-foreground">
                    Thème actif : <span className="font-semibold text-foreground">{currentTheme.emoji} {currentTheme.name}</span>
                  </p>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Menu Consoles */}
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
                  <div className="w-4 h-4 bg-blue-600 rounded mr-2"></div>Nintendo Wii U
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/3ds" className="flex items-center">
                  <div className="w-4 h-4 bg-cyan-600 rounded mr-2"></div>Nintendo 3DS
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/wii" className="flex items-center">
                  <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>Nintendo Wii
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
          {user ? (
            <div className="flex items-center space-x-2">
              <AvatarWithInitials
                name={user.username}
                className="w-8 h-8"
                fallbackClassName="bg-secondary text-white"
              />
              <span className="font-medium text-[#333333]">{user.username}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
              >
                {logoutMutation.isPending ? "Déconnexion…" : "Déconnexion"}
              </Button>
            </div>
          ) : (
            <Link href="/auth">
              <Button size="sm">Se connecter / S'inscrire</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
