import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Surrender" detail="Repeat gently." />;
}