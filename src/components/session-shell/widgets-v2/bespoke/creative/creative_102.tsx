import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sketch" detail="No image to make." />;
}