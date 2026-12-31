import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connect 5" detail="The sitting is complete." />;
}