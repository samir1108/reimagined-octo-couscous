import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bridge 2" detail="Leave nothing loose." />;
}