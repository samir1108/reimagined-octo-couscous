import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Visualize 4" detail="No image to make." />;
}