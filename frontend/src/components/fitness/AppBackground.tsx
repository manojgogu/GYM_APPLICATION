export function AppBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-app-radial" />
      <div className="absolute inset-0 grid-lines opacity-60" />
      <div className="orb -left-40 top-[-12rem] h-[34rem] w-[34rem] bg-volt-700/20 animate-breathe" />
      <div className="orb -right-40 top-[30%] h-[28rem] w-[28rem] bg-mint-600/10 animate-breathe" style={{ animationDelay: '-3s' }} />
      <div className="orb bottom-[-16rem] left-[38%] h-[30rem] w-[30rem] bg-volt-500/[0.06]" />
      <div className="absolute inset-0 noise" />
    </div>
  );
}
