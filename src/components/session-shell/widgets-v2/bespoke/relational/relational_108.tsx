import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Love" detail="One honest sentence." />;
}