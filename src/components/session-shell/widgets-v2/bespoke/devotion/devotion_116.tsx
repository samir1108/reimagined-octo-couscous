import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reverence" detail="Keep the thread." />;
}