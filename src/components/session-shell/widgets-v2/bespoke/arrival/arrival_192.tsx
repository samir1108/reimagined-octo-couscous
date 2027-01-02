import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Opening 5" detail="Nothing to prepare." />;
}