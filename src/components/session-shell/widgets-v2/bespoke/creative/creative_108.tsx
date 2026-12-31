import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Visualize" detail="No image to make." />;
}