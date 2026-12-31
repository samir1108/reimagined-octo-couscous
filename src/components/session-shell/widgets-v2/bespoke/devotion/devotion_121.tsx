import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Prayer 2" detail="Repeat gently." />;
}