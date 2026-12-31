import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Honor 2" detail="One honest sentence." />;
}