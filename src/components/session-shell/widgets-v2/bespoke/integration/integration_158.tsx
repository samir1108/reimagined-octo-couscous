import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="One 3" detail="Leave nothing loose." />;
}