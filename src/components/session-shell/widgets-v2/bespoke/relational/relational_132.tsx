import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dialogue 2" detail="One honest sentence." />;
}