import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Express 5" detail="Play without a goal." />;
}