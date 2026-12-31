import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consolidate 4" detail="Carry one thing forward." />;
}