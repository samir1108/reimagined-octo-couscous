import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom113Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Insight" detail="Read it twice." />;
}