import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import MobileNav from "@/components/MobileNav";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex justify-center">
      <div className="flex w-full max-w-[1280px]">
        <Sidebar />
        <main className="flex-1 min-w-0 border-x border-border max-w-[600px] pb-16 md:pb-0">
          {children}
        </main>
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}
