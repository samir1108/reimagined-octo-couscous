import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sense 5" detail="Track it honestly." />;
}