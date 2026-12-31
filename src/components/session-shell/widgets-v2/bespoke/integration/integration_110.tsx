import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Harvest" detail="Leave nothing loose." />;
}