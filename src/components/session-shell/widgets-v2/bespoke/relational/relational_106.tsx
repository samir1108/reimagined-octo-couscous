import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Compassion" detail="Say it with care." />;
}