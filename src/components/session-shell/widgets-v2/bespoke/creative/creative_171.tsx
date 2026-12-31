import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Design 4" detail="Play without a goal." />;
}