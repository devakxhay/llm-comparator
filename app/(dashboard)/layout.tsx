import NavigationHeader from "@/components/NavigationHeader";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <NavigationHeader />
      {children}
    </div>
  );
}
