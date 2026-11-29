/** Renders a trailing full stop in the accent colour — the site's signature mark (as in "EK."). */
export function AccentPeriod({ text }: { text: string }) {
  if (!text.endsWith('.')) return <>{text}</>;
  return (
    <>
      {text.slice(0, -1)}
      <span className="text-accent">.</span>
    </>
  );
}
