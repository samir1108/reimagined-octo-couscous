import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Surrender 4" detail="Repeat gently." />;
}