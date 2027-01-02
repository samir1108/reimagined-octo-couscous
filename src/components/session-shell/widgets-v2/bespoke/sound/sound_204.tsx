import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bell 6" detail="No need to name it." />;
}