import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Create 5" detail="No image to make." />;
}