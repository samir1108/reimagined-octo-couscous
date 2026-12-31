import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Carry 2" detail="Leave nothing loose." />;
}