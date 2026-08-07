export function RequestInspector() {
  return (
    <div className="flex flex-col h-full bg-background font-mono text-xs items-center justify-center text-muted-foreground">
      <p>No REST requests recorded.</p>
      <p className="mt-2 text-primary opacity-50">This panel will log all outgoing HTTP calls to the Runtime APIs.</p>
    </div>
  );
}
