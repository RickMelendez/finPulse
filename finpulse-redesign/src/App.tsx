import { DesktopRail, MobileHeader, MobileTabBar } from "./components/shell";
import { useHashRoute } from "./hooks/useHashRoute";
import { findRoute } from "./routes";

export default function App() {
  const { route, go } = useHashRoute();
  const { Screen } = findRoute(route);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <DesktopRail route={route} go={go} />
      <MobileHeader />
      <main className="screen min-w-0 pb-28 lg:pb-0">
        <Screen go={go} />
      </main>
      <MobileTabBar route={route} go={go} />
    </div>
  );
}
