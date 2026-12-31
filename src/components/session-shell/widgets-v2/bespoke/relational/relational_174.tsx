import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational174Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holding 4" detail="One honest sentence." />;
}