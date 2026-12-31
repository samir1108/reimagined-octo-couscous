import { PracticeUniverseTab } from "@/components/practice/universe/PracticeUniverseTab";
import { PracticeErrorBoundary } from "@/components/practice/universe/PracticeErrorBoundary";

export default function Practice() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 pb-20 lg:max-w-4xl">
      <PracticeErrorBoundary>
        <PracticeUniverseTab />
      </PracticeErrorBoundary>
    </div>
  );
}
