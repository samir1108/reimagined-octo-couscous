import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observe 6" detail="One breath at a time." />;
}