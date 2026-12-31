import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gather 4" detail="The sitting is complete." />;
}