import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Form 2" detail="No image to make." />;
}