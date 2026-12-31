import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consolidate" detail="Carry one thing forward." />;
}