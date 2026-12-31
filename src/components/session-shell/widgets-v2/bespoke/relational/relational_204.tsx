import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Repair 6" detail="One honest sentence." />;
}