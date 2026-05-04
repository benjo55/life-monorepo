// Withdrawal/components/ScopeSelector.tsx

import { Wrap, WrapItem, useRadioGroup } from "@chakra-ui/react";
import MyRadio from "../../../../Commons/Basic/MyRadio";
import { Globe, Package, Repeat } from "lucide-react";
import { OperationMode } from "../../OperationCore/operation.enums";

interface Props {
  value: OperationMode;
  onChange: (operationMode: OperationMode) => void;
}

const ScopeSelector: React.FC<Props> = ({ value, onChange }) => {
  const { getRootProps, getRadioProps } = useRadioGroup({
    name: "operation-mode",
    value,
    onChange: (v) => onChange(v as OperationMode),
  });

  const group = getRootProps();

  return (
    <Wrap {...group} spacing="16px">
      <WrapItem>
        <MyRadio
          {...getRadioProps({ value: OperationMode.GLOBAL })}
          icon={<Globe size={18} />}
        >
          Global
        </MyRadio>
      </WrapItem>

      <WrapItem>
        <MyRadio
          {...getRadioProps({
            value: OperationMode.COMPARTMENT,
          })}
          icon={<Package size={18} />}
        >
          Compartiment
        </MyRadio>
      </WrapItem>

      <WrapItem>
        <MyRadio
          {...getRadioProps({
            value: OperationMode.MANUAL,
          })}
          icon={<Repeat size={18} />}
        >
          Support (manuel)
        </MyRadio>
      </WrapItem>
    </Wrap>
  );
};

export default ScopeSelector;
