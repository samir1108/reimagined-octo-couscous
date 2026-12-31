import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Compose" detail="Play without a goal." />;
}