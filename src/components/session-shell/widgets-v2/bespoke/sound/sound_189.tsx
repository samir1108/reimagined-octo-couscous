import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Silence 5" detail="Hear, then rest." />;
}