import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Insight 2" detail="The sitting is complete." />;
}