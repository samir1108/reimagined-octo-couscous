import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Seal 6" detail="The sitting is complete." />;
}