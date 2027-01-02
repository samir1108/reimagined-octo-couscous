import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Frame 2" detail="Make it fit your life." />;
}