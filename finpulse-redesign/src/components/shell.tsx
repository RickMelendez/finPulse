import { useRepository } from "../services/context";
import { MOBILE_ROUTES, ROUTE_TABLE, type RouteConfig } from "../routes";
import type { GoTo, Route } from "../types";
import { MarkIcon } from "./Icons";

export function DesktopRail({ route, go }: { route: Route; go: GoTo }) {
  const user = useRepository().getUser();
  return (
    <aside className="hidden border-r border-rule bg-paper-2/60 lg:block">
      <div className="sticky top-0 flex h-dvh flex-col px-5 py-6">
        <a
          href="#/home"
          onClick={(event) => {
            event.preventDefault();
            go("home");
          }}
          className="flex items-center gap-2.5"
        >
          <MarkIcon />
          <span className="font-serif text-[28px] leading-none tracking-tight">FinPulse</span>
        </a>
        <nav aria-label="Main" className="mt-10 flex flex-col gap-0.5">
          {ROUTE_TABLE.map(({ id, label, Icon, badge }) => {
            const isActive = id === route;
            return (
              <button
                key={id}
                onClick={() => go(id)}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex items-center gap-3 px-3 py-2.5 text-left text-[15px] transition-colors ${isActive ? "text-paper" : "text-ink-2 hover:text-ink"}`}
              >
                {isActive && <span className="tabpill absolute inset-0 bg-ink" />}
                <Icon className="relative size-[18px]" />
                <span className="relative">{label}</span>
                {badge && (
                  <span className={`relative ml-auto font-mono text-[10px] ${isActive ? "text-persimmon-soft" : "text-persimmon-ink"}`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="mt-auto">
          <div className="border border-dashed border-ink-3/60 p-3 font-mono text-[10.5px] leading-relaxed text-ink-2">
            SAMPLE DATA. Every name, merchant and number here is made up for this demo.
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-rule pt-4">
            <div className="grid size-9 place-items-center bg-cobalt font-serif text-lg text-paper">{user.first[0]}</div>
            <div className="leading-tight">
              <div className="text-sm">
                {user.first} {user.last}
              </div>
              <div className="font-mono text-[10.5px] text-ink-3">{user.household}</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-rule bg-paper/90 px-5 py-3 backdrop-blur lg:hidden">
      <div className="flex items-center gap-2">
        <MarkIcon className="size-6" />
        <span className="font-serif text-2xl leading-none">FinPulse</span>
      </div>
      <span className="border border-dashed border-ink-3/70 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-ink-2">
        Sample data
      </span>
    </header>
  );
}

export function MobileTabBar({ route, go }: { route: Route; go: GoTo }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="grid grid-cols-4">
        {MOBILE_ROUTES.map((config) => (
          <MobileTab key={config.id} config={config} isActive={config.id === route} go={go} />
        ))}
      </div>
    </nav>
  );
}

function MobileTab({ config, isActive, go }: { config: RouteConfig; isActive: boolean; go: GoTo }) {
  const { id, label, Icon, featured } = config;
  const current = isActive ? "page" : undefined;
  if (featured) {
    return (
      <button onClick={() => go(id)} aria-current={current} className="relative -mt-5 flex flex-col items-center gap-1 pb-3 text-[11px] text-ink">
        <span
          className={`grid size-12 place-items-center border border-ink ${isActive ? "bg-ink text-paper" : "bg-persimmon text-paper"} shadow-[3px_3px_0_var(--color-ink)]`}
        >
          <Icon className="size-[22px]" />
        </span>
        {label}
      </button>
    );
  }
  return (
    <button
      onClick={() => go(id)}
      aria-current={current}
      className={`relative flex flex-col items-center gap-1 pt-2.5 pb-3 text-[11px] ${isActive ? "text-ink" : "text-ink-3"}`}
    >
      {isActive && <span className="tabpill absolute inset-x-5 top-0 h-[3px] bg-persimmon" />}
      <Icon className="size-[22px]" />
      {label}
    </button>
  );
}
