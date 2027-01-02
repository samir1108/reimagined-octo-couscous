import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trataka 2" detail="Stay a moment longer." />;
}