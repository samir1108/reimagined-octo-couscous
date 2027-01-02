import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settings 4" detail="Shape the container." />;
}