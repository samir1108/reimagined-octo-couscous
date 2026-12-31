import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Express 2" detail="Play without a goal." />;
}