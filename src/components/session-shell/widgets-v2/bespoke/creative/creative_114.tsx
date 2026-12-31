import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shape" detail="No image to make." />;
}