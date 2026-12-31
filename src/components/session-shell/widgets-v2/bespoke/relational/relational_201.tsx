import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening 6" detail="Keep the door open." />;
}