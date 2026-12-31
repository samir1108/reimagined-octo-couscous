import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Collage 6" detail="No image to make." />;
}