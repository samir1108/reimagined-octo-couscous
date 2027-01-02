import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bowl 4" detail="Hear, then rest." />;
}