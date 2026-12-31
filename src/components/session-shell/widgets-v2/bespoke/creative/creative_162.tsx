import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sketch 4" detail="No image to make." />;
}