import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Long Exhale 2" detail="One breath at a time." />;
}