import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Offering 2" detail="Keep the thread." />;
}