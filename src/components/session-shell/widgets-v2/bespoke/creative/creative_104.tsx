import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Collage" detail="Shape what has no words." />;
}