import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connect 4" detail="Carry one thing forward." />;
}