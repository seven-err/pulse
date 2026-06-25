import { BottomNavigation } from "../components/BottomNavigation";

interface AppLayoutProps {
  children: React.ReactNode;
  hideNav?: boolean;
}

export function AppLayout({ children, hideNav = false }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex justify-center">
      <div className="w-full max-w-md md:max-w-lg relative flex flex-col min-h-screen pulse-shell">
        <main className={`flex-1 overflow-y-auto ${hideNav ? "pb-4" : "pb-24"}`}>
          {children}
        </main>
        {!hideNav && <BottomNavigation />}
      </div>
    </div>
  );
}
