import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational120Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connection 2" detail="One honest sentence." />;
}