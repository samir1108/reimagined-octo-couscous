import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Paint 6" detail="Play without a goal." />;
}