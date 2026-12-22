import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex justify-center">
      <div className="flex w-full max-w-[1280px]">
        <Sidebar />
        <main className="flex-1 min-w-0 border-x border-border max-w-[600px]">
          {children}
        </main>
        <RightSidebar />
      </div>
    </div>
  );
}
