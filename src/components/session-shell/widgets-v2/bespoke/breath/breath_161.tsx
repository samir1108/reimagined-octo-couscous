import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Deep Exhale 4" detail="Soften and return." />;
}