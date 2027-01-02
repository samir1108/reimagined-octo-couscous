import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Heart" detail="Read the signal." />;
}