import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Weave 3" detail="Leave nothing loose." />;
}