import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ritual 3" detail="Keep the thread." />;
}