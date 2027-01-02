import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Privacy" detail="Choose the shape of practice." />;
}