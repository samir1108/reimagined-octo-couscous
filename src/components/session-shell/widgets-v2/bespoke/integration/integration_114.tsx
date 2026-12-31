import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bridge" detail="Close it gently." />;
}