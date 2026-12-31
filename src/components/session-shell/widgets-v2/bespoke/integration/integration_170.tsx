import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Harvest 4" detail="Leave nothing loose." />;
}