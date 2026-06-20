interface PageShellProps {
  children: React.ReactNode;
  /** Gradient blob color variants */
  gradients?: { position: string; color: string }[];
  maxWidth?: string;
}

const DEFAULT_GRADIENTS = [
  {
    position: "top-[-10%] left-[-10%]",
    color: "bg-indigo-900/10",
  },
  {
    position: "bottom-[-10%] right-[-10%]",
    color: "bg-emerald-900/10",
  },
];

/**
 * Shared page shell with dark background, floating gradient blobs,
 * and a max-width container. Replaces the duplicated wrapper in
 * all 3 page routes.
 */
export default function PageShell({
  children,
  gradients = DEFAULT_GRADIENTS,
  maxWidth = "max-w-[1400px]",
}: PageShellProps) {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-indigo-500/30 font-sans">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {gradients.map((g, i) => (
          <div
            key={i}
            className={`absolute ${g.position} w-[40vw] h-[40vw] rounded-full ${g.color} blur-[120px]`}
          />
        ))}
      </div>

      <div className={`relative z-10 ${maxWidth} mx-auto px-6 py-8 lg:px-12`}>
        {children}
      </div>
    </main>
  );
}
