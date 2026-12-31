import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Close 4" detail="Leave nothing loose." />;
}