import { NavSidebar } from "@/components/nav-sidebar";
import { NavBottom } from "@/components/nav-bottom";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <NavSidebar />
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="max-w-3xl mx-auto px-4 py-6 md:px-6 md:py-8 pb-20 md:pb-8">
          {children}
        </div>
      </main>
      <NavBottom />
    </div>
  );
}
