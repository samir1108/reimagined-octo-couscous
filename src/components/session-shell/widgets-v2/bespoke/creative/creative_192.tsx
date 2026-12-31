import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Form 5" detail="No image to make." />;
}