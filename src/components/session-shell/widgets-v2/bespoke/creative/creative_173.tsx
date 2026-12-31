import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Color 4" detail="Let the hand lead." />;
}