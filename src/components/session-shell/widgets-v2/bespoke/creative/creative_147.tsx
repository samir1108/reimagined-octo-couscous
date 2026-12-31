import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Imagine 3" detail="Play without a goal." />;
}