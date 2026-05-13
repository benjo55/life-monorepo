import { ComponentType } from "react";
import "react-international-phone";

declare module "react-international-phone" {
  export interface PhoneInputProps {
    dropdownProps?: {
      className?: string;
      containerComponent?: ComponentType<Record<string, unknown>>;
    };
  }
}
