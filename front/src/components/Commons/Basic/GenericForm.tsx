import { Box } from "@chakra-ui/react";
import { FieldValues } from "react-hook-form";
import { Event } from "../../../common/functions/functions";
import { Action } from "../../../services/constants";
import { Field } from "../interfaces";
import CustomContainer from "./CustomContainer";
import DefinitionItem from "./DefinitionItem";
import HeaderContainer from "./HeaderContainer";
import MyActions from "./MyActions";
import MyInput from "./MyInput";

interface Props {
  heading?: string;
  action: Action;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fields: Field<any>[]; // au lieu de FormProps
  handleChange?: (event: Event) => void;
  handleChangeRadio?: (id: string, value: string) => void;
  handleChangeCheck?: (id: string, checked: boolean | string[]) => void;
  handleCancel: () => void;
  isSubmitDisabled?: boolean;
}

const GenericForm = <T extends FieldValues>({
  heading,
  action,
  fields,
  handleChange,
  handleCancel,
  handleChangeCheck,
  handleChangeRadio,
  isSubmitDisabled,
}: Props) => {
  const renderViewFields = () =>
    fields.map((field) => (
      <DefinitionItem
        key={field.id}
        libelle={field.label}
        value={field.value ?? ""}
        link={field.link}
        onBeforeNavigate={field.onBeforeNavigate}
        description={field.showDescriptions ? field.description : undefined}
      />
    ));

  // console.log("Field Value ", fields);

  const renderEditFields = () =>
    fields.map((field) => (
      <Box key={field.id}>
        <MyInput<T>
          id={field.id}
          label={field.label}
          placeholder={field.placeholder ?? ""}
          value={field.value}
          type={field.type}
          items={field.items ?? []}
          disabled={field.disabled ?? false}
          readonly={field.readonly}
          hidden={field.hidden ?? false}
          highlightBorder={field.highlightBorder}
          onChange={field.onChange ?? handleChange}
          onChangeRadio={
            field.onChangeRadio
              ? (value) => field.onChangeRadio?.(value)
              : handleChangeRadio
                ? (value) => handleChangeRadio(field.id, value)
                : undefined
          }
          onChangeCheck={
            field.onChangeCheck
              ? (values) => field.onChangeCheck?.(values) // Appelle directement field.onChangeCheck si défini
              : handleChangeCheck
                ? (values: string[] | boolean) =>
                    handleChangeCheck(field.id, values) // Fallback sur handleChangeCheck
                : undefined
          }
          onSelectTypeahead={field.onSelectTypeahead}
          renderTypeahead={field.renderTypeahead}
          apiEndpoint={field.apiEndpoint}
          selectedItem={field.selectedItem}
          handleClick={field.handleClick}
          action={action}
          description={field.description}
          descriptionVariant={field.descriptionVariant}
          showDescriptions={field.showDescriptions}
        />
      </Box>
    ));

  // useEffect(() => {
  //   console.log("🔍 GenericForm fields:", fields);
  // }, [fields]);

  return (
    <CustomContainer>
      {heading && <HeaderContainer heading={heading} />}
      <Box p={2}>
        {action === Action.View ? renderViewFields() : renderEditFields()}
      </Box>
      {action !== Action.View && (
        <MyActions
          onClickCancel={() => {
            handleCancel();
          }}
          isSubmitDisabled={isSubmitDisabled}
        />
      )}
    </CustomContainer>
  );
};

export default GenericForm;
