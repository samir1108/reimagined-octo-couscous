import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative126Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Create 2" detail="No image to make." />;
}