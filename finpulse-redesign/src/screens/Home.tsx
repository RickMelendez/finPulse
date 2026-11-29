import { Page, PageHeader } from "../components/ui";
import { useRepository } from "../services/context";
import type { GoTo } from "../types";
import {
  EnvelopePreview,
  MonthlyBrief,
  NetPosition,
  NudgeList,
  RecentTransactions,
  SpendingChart,
} from "./home-sections";

export default function Home({ go }: { go: GoTo }) {
  const repository = useRepository();
  const user = repository.getUser();
  return (
    <Page>
      <PageHeader
        kicker="Saturday, 28 November · week 48"
        title={`Good afternoon, ${user.first}.`}
        titleClassName="mt-2 font-serif text-[44px] leading-[0.95] tracking-[-0.01em] lg:text-[64px]"
      >
        <div className="hidden font-mono text-[11px] text-ink-3 lg:block">
          Last synced 3:41 PM · {repository.getAccounts().length} accounts
        </div>
      </PageHeader>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <MonthlyBrief go={go} />
        <NetPosition />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <SpendingChart />
        <NudgeList />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 pb-16 lg:grid-cols-12 lg:gap-12">
        <EnvelopePreview go={go} />
        <RecentTransactions go={go} />
      </div>
    </Page>
  );
}
