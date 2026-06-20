interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable glassmorphic card wrapper.
 * Replaces the repeated pattern:
 *   rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl
 */
export default function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div
      className={`rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
}
