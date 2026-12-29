import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import RiiversePage from "@/pages/riiverse-page";
import TviiPage from "@/pages/tvii-page";
import DiscordPage from "@/pages/discord-page";
import SettingsPage from "@/pages/settings-page";
import AuthPage from "@/pages/auth-page";
import ProfilePage from "@/pages/profile-page";
import WiiUPage from "@/pages/wiiu-page";
import ThreeDSPage from "@/pages/3ds-page";
import WiiPage from "@/pages/wii-page";
import HomeMailPage from "@/pages/home-mail-page";
import HomeNewsPage from "@/pages/home-news-page";
import OptionPlusPage from "@/pages/option-plus-page";
import HomeWeatherPage from "@/pages/home-weather-page";
import HomeGPTPage from "@/pages/home-gpt-page";
import HomeSensorPage from "@/pages/home-sensor-page";
import HomeBackupPage from "@/pages/home-backup-page";
import HomeTesterPage from "@/pages/home-tester-page";
import RadioUPage from "@/pages/radio-u-page";
import ThreeDRadioSPage from "@/pages/3d-radio-s-page";
import DegatsZonePage from "@/pages/degats-zone-page";
import MiiMotoPage from "@/pages/mii-moto-page";
import UrTrophyPage from "@/pages/ur-trophy-page";
import ThreeDScorePage from "@/pages/3dscore-page";
import GiveMiiRealYoutubePage from "@/pages/give-mii-real-youtube-page";
import HomeChatXPage from "@/pages/home-chat-x-page";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { LanguageProvider } from "./hooks/use-language";
import { ThemeProvider } from "./hooks/use-theme";
import AdminThemePage from "@/pages/admin-theme-page";
import AdminDashboardPage from "@/pages/admin-dashboard-page";
import InstalledAppPage from "@/pages/installed-app-page";
import UpdatesPage from "@/pages/updates-page";
import DownloadsPage from "@/pages/downloads-page";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/admin" component={AdminDashboardPage} />
      <Route path="/admin/theme" component={AdminThemePage} />
      <Route path="/" component={HomePage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/wiiu" component={WiiUPage} />
      <Route path="/3ds" component={ThreeDSPage} />
      <Route path="/wii" component={WiiPage} />
      <Route path="/riiverse" component={RiiversePage} />
      <Route path="/tvii" component={TviiPage} />
      <Route path="/discord" component={DiscordPage} />
      <Route path="/home-mail" component={HomeMailPage} />
      <Route path="/home-news" component={HomeNewsPage} />
      <Route path="/option-plus" component={OptionPlusPage} />
      <Route path="/home-weather" component={HomeWeatherPage} />
      <Route path="/home-gpt" component={HomeGPTPage} />
      <Route path="/home-sensor" component={HomeSensorPage} />
      <Route path="/home-backup" component={HomeBackupPage} />
      <Route path="/home-tester" component={HomeTesterPage} />
      <Route path="/radio-u" component={RadioUPage} />
      <Route path="/3d-radio-s" component={ThreeDRadioSPage} />
      <Route path="/degats-zone" component={DegatsZonePage} />
      <Route path="/mii-moto" component={MiiMotoPage} />
      <Route path="/ur-trophy" component={UrTrophyPage} />
      <Route path="/3dscore" component={ThreeDScorePage} />
      <Route path="/give-mii-real-youtube" component={GiveMiiRealYoutubePage} />
      <Route path="/home-chat-x" component={HomeChatXPage} />
      <Route path="/updates" component={UpdatesPage} />
      <Route path="/downloads" component={DownloadsPage} />
      <Route path="/apps/:slug" component={InstalledAppPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function RealtimeDataSync() {
  const { user } = useAuth();

  useEffect(() => {
    if (!import.meta.env.PROD || !user) return;

    const events = new EventSource("/api/events");
    let refreshTimer: number | undefined;
    const refreshQueries = () => {
      if (refreshTimer !== undefined) return;
      refreshTimer = window.setTimeout(() => {
        refreshTimer = undefined;
        void queryClient.invalidateQueries();
      }, 150);
    };

    events.addEventListener("data-change", refreshQueries);
    return () => {
      events.removeEventListener("data-change", refreshQueries);
      events.close();
      if (refreshTimer !== undefined) window.clearTimeout(refreshTimer);
    };
  }, [user?.id]);

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RealtimeDataSync />
        <LanguageProvider>
          <ThemeProvider>
            <Router />
            <Toaster />
          </ThemeProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
