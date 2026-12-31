import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bridge 5" detail="Leave nothing loose." />;
}