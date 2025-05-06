import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { WelcomeHeader } from "@/components/home/welcome-header";
import { AppIconsGrid } from "@/components/home/app-icons-grid";
import { ActivityFeed } from "@/components/home/activity-feed";

export default function HomePage() {
  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        <WelcomeHeader />
        <AppIconsGrid />
        <ActivityFeed />
      </main>
      
      <Footer />
    </div>
  );
}
