import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta177Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Space 4" detail="Make it fit your life." />;
}