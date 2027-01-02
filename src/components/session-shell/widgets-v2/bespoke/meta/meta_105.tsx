import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Exit" detail="Make it fit your life." />;
}