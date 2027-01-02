import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival120Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gentle Entry" detail="Nothing to prepare." />;
}