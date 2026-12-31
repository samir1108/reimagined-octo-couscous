import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connect" detail="Carry one thing forward." />;
}