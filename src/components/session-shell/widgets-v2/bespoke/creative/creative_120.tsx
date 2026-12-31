import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative120Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Draw 2" detail="No image to make." />;
}