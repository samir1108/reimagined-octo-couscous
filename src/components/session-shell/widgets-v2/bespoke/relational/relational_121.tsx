import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening 2" detail="Speak for yourself." />;
}