import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals191Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Measure 5" detail="Read the signal." />;
}