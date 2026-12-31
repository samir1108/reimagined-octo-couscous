import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Boundary 6" detail="Listen first." />;
}