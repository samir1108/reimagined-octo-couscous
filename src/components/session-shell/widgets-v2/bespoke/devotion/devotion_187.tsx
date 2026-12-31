import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Devotion 5" detail="Repeat gently." />;
}