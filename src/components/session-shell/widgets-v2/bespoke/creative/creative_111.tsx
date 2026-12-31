import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Design" detail="Play without a goal." />;
}