import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Support 3" detail="Listen first." />;
}