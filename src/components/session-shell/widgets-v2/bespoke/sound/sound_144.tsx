import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bell 3" detail="No need to name it." />;
}