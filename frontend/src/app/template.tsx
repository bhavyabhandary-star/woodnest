// Re-mounts on every navigation, so each page gets a short, calm entrance.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="wn-page">{children}</div>;
}
