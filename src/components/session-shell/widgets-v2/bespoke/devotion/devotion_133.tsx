import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sacred 2" detail="Repeat gently." />;
}