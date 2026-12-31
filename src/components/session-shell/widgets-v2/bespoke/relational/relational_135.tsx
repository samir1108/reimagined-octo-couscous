import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Support 2" detail="Keep the door open." />;
}