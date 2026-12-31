import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Japa 3" detail="Repeat gently." />;
}