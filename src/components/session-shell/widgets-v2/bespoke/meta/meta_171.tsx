import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Layout 4" detail="Make it fit your life." />;
}