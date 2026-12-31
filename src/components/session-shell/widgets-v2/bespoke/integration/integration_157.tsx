import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Whole 3" detail="Carry one thing forward." />;
}