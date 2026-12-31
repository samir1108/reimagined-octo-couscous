import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Imagine 2" detail="Start with one mark." />;
}