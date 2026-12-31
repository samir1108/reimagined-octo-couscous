import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative124Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Collage 2" detail="Make something the mind cannot argue with." />;
}