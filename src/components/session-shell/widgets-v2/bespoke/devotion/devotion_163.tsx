import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Puja 4" detail="Repeat gently." />;
}