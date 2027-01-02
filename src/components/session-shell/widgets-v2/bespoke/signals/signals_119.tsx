import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Log" detail="Read the signal." />;
}