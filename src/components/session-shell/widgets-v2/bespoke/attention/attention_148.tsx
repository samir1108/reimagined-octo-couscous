import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stillness 3" detail="Notice the next breath." />;
}