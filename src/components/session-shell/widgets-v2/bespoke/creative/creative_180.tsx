import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Draw 5" detail="No image to make." />;
}