import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connection 5" detail="One honest sentence." />;
}