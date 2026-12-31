import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dialogue 5" detail="One honest sentence." />;
}