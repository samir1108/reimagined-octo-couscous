import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect 2" detail="Leave nothing loose." />;
}