import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Empathy 6" detail="Say it with care." />;
}