import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Exit 3" detail="Choose the shape of practice." />;
}