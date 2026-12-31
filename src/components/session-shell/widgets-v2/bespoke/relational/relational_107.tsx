import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Kindness" detail="Listen first." />;
}