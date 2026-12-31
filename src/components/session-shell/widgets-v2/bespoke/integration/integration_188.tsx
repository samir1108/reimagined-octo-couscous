import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect 5" detail="Leave nothing loose." />;
}