import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pattern 2" detail="Play without a goal." />;
}