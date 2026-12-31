import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Color 5" detail="Start with one mark." />;
}