import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connection 3" detail="Make room for both." />;
}