import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Clear 3" detail="Nothing to force." />;
}