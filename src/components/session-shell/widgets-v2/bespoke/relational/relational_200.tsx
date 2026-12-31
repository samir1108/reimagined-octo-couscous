import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connection 6" detail="Make room for both." />;
}