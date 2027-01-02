import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sun Breath 2" detail="Notice the next breath." />;
}