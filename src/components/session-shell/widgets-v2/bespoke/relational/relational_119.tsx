import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gratitude" detail="Listen first." />;
}