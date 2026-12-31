import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Summary 6" detail="Leave nothing loose." />;
}