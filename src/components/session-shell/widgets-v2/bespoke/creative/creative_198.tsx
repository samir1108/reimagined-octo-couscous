import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Flow 5" detail="No image to make." />;
}