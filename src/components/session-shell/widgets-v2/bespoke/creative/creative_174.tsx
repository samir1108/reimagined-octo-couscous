import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative174Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shape 4" detail="No image to make." />;
}