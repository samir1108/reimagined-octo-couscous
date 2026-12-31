import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational181Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening 5" detail="Speak for yourself." />;
}