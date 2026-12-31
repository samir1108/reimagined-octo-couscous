import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Art 3" detail="No image to make." />;
}