import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Unify" detail="Leave nothing loose." />;
}