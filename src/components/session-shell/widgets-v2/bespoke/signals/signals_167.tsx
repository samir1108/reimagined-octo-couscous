import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stress 4" detail="Read the signal." />;
}