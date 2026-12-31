import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Color 3" detail="Play without a goal." />;
}