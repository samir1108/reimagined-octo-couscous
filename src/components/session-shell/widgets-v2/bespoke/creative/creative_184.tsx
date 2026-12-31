import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative184Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Collage 5" detail="Make something the mind cannot argue with." />;
}