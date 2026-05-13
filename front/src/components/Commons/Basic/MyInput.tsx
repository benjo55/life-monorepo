import DOMPurify from "dompurify";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Collapse,
  HStack,
  IconButton,
  Input,
  InputGroup,
  InputProps,
  Select,
  SelectProps,
  Stack,
  Text,
  Textarea,
  TextareaProps,
  useCheckboxGroup,
  useColorModeValue,
  useRadioGroup,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { FieldValues } from "react-hook-form";

import AddressManagerJson from "./AddressManagerJson";
import CityInseeManager from "./CityInseeManager";
import EmailInput from "./EmailInput";
import MyButton from "./MyButton";
import MyCheckbox from "./MyCheckBox";
import PhoneNumberInput from "./MyPhoneInput";
import MyRadio from "./MyRadio";
import Typeahead from "./Typeahead";
import { ChevronUpIcon, ChevronDownIcon } from "@chakra-ui/icons";
import ReactQuill from "react-quill";
import { CityJson, Field, GeoJSONFeature } from "../interfaces";
import { toDateTimeLocalString } from "../../../common/functions/functions";
import AddressManager from "./AddressManager";
import TypeaheadMulti from "./Inputs/TypeaheadMulti";
import Person from "../../../entities/Person";
import FinancialSupport from "../../../entities/FinancialSupport";
import SupportsEditor from "./Inputs/SupportsEditor";
import OptionsEditor from "./Inputs/OptionsEditor";
import DocumentsUploader from "./Inputs/DocumentsUploader";

type SelectOption = {
  value: string | number;
  label: string;
};

const isSelectOption = (item: unknown): item is SelectOption => {
  return (
    typeof item === "object" &&
    item !== null &&
    "value" in item &&
    "label" in item
  );
};

const isStringItem = (item: unknown): item is string =>
  typeof item === "string";

const MyInput = <T extends FieldValues>({
  id,
  disabled = false,
  readonly,
  hidden = false,
  label,
  type = "text",
  placeholder = "",
  value,
  highlightBorder = false,
  onChange,
  onChangeRadio,
  onChangeCheck,
  handleClick,
  onSelectTypeahead,
  renderTypeahead,
  items,
  renderItemLabel: _renderItemLabel,
  apiEndpoint,
  selectedItem,
  action: _action,
  entity,
  description,
  descriptionVariant = "info",
  showDescriptions = false,
  ...props
}: Field<T> &
  InputProps &
  SelectProps &
  TextareaProps & {
    hidden?: boolean;
    highlightBorder?: boolean;
    showDescriptions?: boolean;
    items?: unknown[];
  }) => {
  // --- Hooks (toujours au top, avant tout early return) ---
  const { getRootProps, getRadioProps } = useRadioGroup({
    name: id,
    defaultValue: value?.toString(),
    onChange: onChangeRadio,
  });

  const [selectedAddress, setSelectedAddress] = useState<string | null>(
    String(value) || null,
  );

  const [selectedGeoJSON, setSelectedGeoJSON] = useState<GeoJSONFeature | null>(
    (value as GeoJSONFeature) || null,
  );

  const [selectedCityJSON, setSelectedCityJSON] = useState<CityJson | null>(
    (value as CityJson) || null,
  );

  const [isDescriptionOpen, setIsDescriptionOpen] = useState(showDescriptions);

  const [localValue, setLocalValue] = useState(value ?? "");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalValue(value ?? "");
  }, [value]);

  const { getCheckboxProps } = useCheckboxGroup({
    defaultValue: Array.isArray(value) ? value : [],
    onChange: (values) => {
      const stringValues = values.map((val) => String(val));
      if (onChangeCheck) {
        onChangeCheck(stringValues);
      }
    },
  });

  const bgColor = useColorModeValue("white", "gray.800");
  const textColor = useColorModeValue("gray.800", "gray.100");
  const readonlyBg = useColorModeValue("gray.100", "gray.700");
  const readonlyColor = useColorModeValue("gray.700", "gray.300");
  const borderColor = useColorModeValue("gray.400", "gray.600");
  const highlightBorderColor = useColorModeValue("blue.500", "blue.300");

  if (hidden) {
    return null;
  }

  const group = getRootProps();

  const renderRadioGroup = () => (
    <Wrap {...group} spacing="10px">
      {items?.map((item) => {
        const val = isSelectOption(item) ? item.value : String(item);
        const label = isSelectOption(item) ? item.label : String(item);

        return (
          <WrapItem key={val}>
            <MyRadio
              isChecked={value === val}
              isDisabled={disabled}
              {...getRadioProps({ value: val })}
            >
              {label}
            </MyRadio>
          </WrapItem>
        );
      }) || <p>No options available</p>}
    </Wrap>
  );

  const renderSingleCheckBox = () => (
    <MyCheckbox
      isChecked={!!value}
      onChange={(event) => {
        if (onChange) onChange(event); // Appeler le onChange personnalisé
      }}
    >
      {label}
    </MyCheckbox>
  );

  const renderCheckBoxGroup = () => {
    return (
      <Wrap spacing="10px">
        {items?.map((item) => {
          if (!isStringItem(item)) {
            return null;
          }
          const checkboxProps = getCheckboxProps({ value: item });
          return (
            <WrapItem key={item}>
              <MyCheckbox {...checkboxProps}>{item}</MyCheckbox>
            </WrapItem>
          );
        }) || <p>No options available</p>}
      </Wrap>
    );
  };

  const renderSelect = () => (
    <Select
      {...props}
      id={id}
      disabled={disabled}
      value={value}
      placeholder={placeholder}
      onChange={onChange}
      fontWeight={800}
      // 🔹 permet au handler de savoir s'il faut caster en number
      data-value-type={
        props.valueType ??
        (Array.isArray(items) &&
        items.length > 0 &&
        typeof items[0] === "object"
          ? typeof (items[0] as { value?: unknown }).value
          : "string")
      }
    >
      {items && items.length > 0 ? (
        items.map((item, index) =>
          isSelectOption(item) ? (
            <option key={item.value ?? index} value={item.value}>
              {item.label}
            </option>
          ) : (
            <option key={`${String(item)}-${index}`} value={String(item)}>
              {String(item)}
            </option>
          ),
        )
      ) : (
        <option value="">No options available</option>
      )}
    </Select>
  );

  const renderInputTypeahead = () =>
    apiEndpoint && renderTypeahead && onSelectTypeahead ? (
      <Typeahead<T>
        {...props}
        key={id}
        disabled={disabled}
        placeholder={placeholder}
        apiEndpoint={apiEndpoint}
        onSelectTypeahead={onSelectTypeahead}
        renderTypeahead={renderTypeahead}
        selectedItem={String(selectedItem)}
      />
    ) : (
      <p>
        {selectedItem} Il manque des propriétés obligatoires à la configuration
        Typeahead
      </p>
    );

  const renderDefaultInput = () => {
    const normalizeValue = (v: unknown) =>
      typeof v === "string" ? v : typeof v === "number" ? String(v) : ""; // fallback

    // --- Gestion Textarea ---
    if (type === "textarea") {
      return (
        <Textarea
          {...props}
          id={id}
          disabled={disabled}
          placeholder={placeholder}
          value={normalizeValue(localValue)}
          onChange={(e) => {
            setLocalValue(e.target.value);
            if (onChange) onChange(e); // passe le vrai event React natif !
          }}
          fontWeight={600}
        />
      );
    }

    // --- Gestion RichText (ReactQuill) ---
    if (type === "richtext") {
      return (
        <ReactQuill
          value={normalizeValue(localValue)}
          onChange={(val) => setLocalValue(val)}
          theme="snow"
          style={{ minHeight: 150 }}
        />
      );
    }

    // --- Si JSX direct ---
    if (React.isValidElement(value)) {
      return <>{value}</>;
    }

    // --- Input standard ---
    const formattedValue =
      type === "datetime-local" && value instanceof Date
        ? toDateTimeLocalString(value)
        : normalizeValue(localValue);

    return (
      <Input
        {...props}
        id={id}
        disabled={disabled}
        isReadOnly={readonly}
        type={type}
        placeholder={placeholder}
        value={formattedValue}
        onChange={(e) => {
          setLocalValue(e.target.value);
          if (onChange) onChange(e);
        }}
        fontWeight={600}
        bg={readonly ? readonlyBg : bgColor} // ✅ fond adaptatif
        color={readonly ? readonlyColor : textColor} // ✅ texte lisible
        borderWidth={highlightBorder ? "3px" : "1px"} // ✅ bord épais
        borderColor={highlightBorder ? highlightBorderColor : borderColor}
        _disabled={{
          opacity: 0.7,
          cursor: "not-allowed",
          bg: readonlyBg,
          color: readonlyColor,
        }}
      />
    );
  };

  const renderAddressInput = () => {
    const handleSelectAddress = (address: string) => {
      setSelectedAddress(address); // Met à jour l'état local
      if (onChange) {
        // Appelle onChange avec un événement simulé pour notifier le parent
        onChange({
          target: { value: address },
        } as React.ChangeEvent<HTMLInputElement>);
      }
    };

    return (
      <>
        <AddressManager
          {...props}
          id={id}
          disabled={disabled}
          placeholder={placeholder}
          value={selectedAddress || ""}
          fontWeight={600}
          onChange={onChange}
          onSelectAddress={handleSelectAddress}
        />
      </>
    );
  };

  const renderAddressGeoJSONInput = () => {
    const handleSelectGeoJSON = (geoJSON: GeoJSONFeature | null) => {
      if (!geoJSON || !geoJSON.properties || !geoJSON.properties.label) {
        setSelectedGeoJSON(null);
        if (onChange) {
          onChange({
            target: { id, value: "" }, // 🔥 Mettre à vide si supprimé
          } as unknown as React.ChangeEvent<HTMLInputElement>);
        }
        return;
      }

      setSelectedGeoJSON(geoJSON);
      if (onChange) {
        onChange({
          target: { id, value: JSON.stringify(geoJSON) },
        } as unknown as React.ChangeEvent<HTMLInputElement>);
      }
    };

    return (
      <AddressManagerJson
        {...props}
        id={id}
        disabled={disabled}
        placeholder={placeholder}
        value={selectedGeoJSON || ""}
        onSelectAddress={handleSelectGeoJSON}
      />
    );
  };

  const renderCityJSONInput = () => {
    const handleSelectCityJSON = (cityJSON: CityJson | null) => {
      if (!cityJSON || !cityJSON.intitule) {
        setSelectedCityJSON(null);

        if (onChange) {
          onChange({
            target: { id, value: "" }, // 🔥 Assure que entityForm est bien vide
          } as unknown as React.ChangeEvent<HTMLInputElement>);
        }
        return;
      }

      setSelectedCityJSON(cityJSON);
      if (onChange) {
        onChange({
          target: { id, value: JSON.stringify(cityJSON) },
        } as unknown as React.ChangeEvent<HTMLInputElement>);
      }
    };

    return (
      <CityInseeManager
        {...props}
        id={id}
        disabled={disabled}
        placeholder={placeholder}
        value={selectedCityJSON?.intitule || ""}
        onSelectCity={handleSelectCityJSON}
      />
    );
  };

  const renderPhoneNumberInput = () => (
    <PhoneNumberInput
      value={
        typeof value === "string"
          ? value.startsWith("+") // Vérifie si le numéro commence par "+"
            ? value
            : `+${value}`
          : `+${String(value || "")}`
      }
      onChange={(phone: string) => {
        if (onChange) {
          onChange({
            target: { id, value: phone.startsWith("+") ? phone : `+${phone}` },
          } as unknown as React.ChangeEvent<HTMLInputElement>);
        }
      }}
    />
  );

  const renderEmailInput = () => (
    <EmailInput
      label={String(label)}
      value={typeof value === "string" ? value : value?.toString() || ""}
      onChange={(email) => {
        if (onChange) {
          onChange({
            target: { id, value: email },
          } as unknown as React.ChangeEvent<HTMLInputElement>);
        }
      }}
    />
  );

  const renderButton = () => {
    return (
      <MyButton<T>
        isDisabled={disabled}
        title={String(label)}
        handleClick={handleClick || (() => {})}
        entity={entity}
      />
    );
  };

  // const renderDatePicker = ({
  //   id,
  //   value,
  //   onChange,
  //   disabled,
  //   placeholder,
  // }: {
  //   id: string;
  //   value: string | Date | null;
  //   onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  //   disabled?: boolean;
  //   placeholder?: string;
  // }) => {
  //   const [selectedDate, setSelectedDate] = useState<Date | null>(
  //     value ? new Date(value) : null
  //   );

  //   const handleChange = (date: Date | null) => {
  //     setSelectedDate(date);
  //     onChange({
  //       target: { id, value: date ? date.toISOString() : "" },
  //     } as React.ChangeEvent<HTMLInputElement>);
  //   };

  //   return (
  //     <DatePicker
  //       selected={selectedDate}
  //       onChange={handleChange}
  //       showTimeSelect
  //       timeFormat="HH:mm"
  //       timeIntervals={15}
  //       dateFormat="dd/MM/yyyy HH:mm"
  //       locale={fr}
  //       placeholderText={placeholder}
  //       className="custom-datepicker"
  //       disabled={disabled}
  //     />
  //   );
  // };

  // Pour les multi-assurés
  const renderTypeaheadMulti = () => (
    <TypeaheadMulti
      value={Array.isArray(value) ? value.map(Number) : []}
      options={(items as Person[]) || []}
      onChange={(ids) =>
        onChange &&
        onChange({
          target: { id, value: ids },
        } as unknown as React.ChangeEvent<HTMLInputElement>)
      }
      label={label?.toString()}
    />
  );

  // Pour les supports financiers
  const renderSupportsEditor = () => (
    <SupportsEditor
      value={Array.isArray(value) ? value : []}
      onChange={(val) =>
        onChange &&
        onChange({
          target: { id, value: val },
        } as unknown as React.ChangeEvent<HTMLInputElement>)
      }
      supportsList={Array.isArray(items) ? (items as FinancialSupport[]) : []}
    />
  );

  // Pour les options du contrat
  const renderOptionsEditor = () => (
    <OptionsEditor
      value={Array.isArray(value) ? value : []}
      onChange={(val) =>
        onChange &&
        onChange({
          target: { id, value: val },
        } as unknown as React.ChangeEvent<HTMLInputElement>)
      }
    />
  );

  // Pour les documents
  const renderDocumentsUploader = () => (
    <DocumentsUploader
      value={Array.isArray(value) ? value : []}
      onChange={(val) =>
        onChange &&
        onChange({
          target: { id, value: val },
        } as unknown as React.ChangeEvent<HTMLInputElement>)
      }
    />
  );
  const renderComponent = () => {
    switch (type) {
      case "radio":
        return renderRadioGroup();
      case "select":
        return renderSelect();
      case "singlecheck":
        return renderSingleCheckBox();
      case "checkbox":
        return renderCheckBoxGroup();
      case "typeahead":
        return renderInputTypeahead();
      case "typeahead-multi":
        return renderTypeaheadMulti();
      case "supports-editor":
        return renderSupportsEditor();
      case "options-editor":
        return renderOptionsEditor();
      case "documents-uploader":
        return renderDocumentsUploader();
      case "address":
        return renderAddressInput();
      case "addressGeoJSON":
        return renderAddressGeoJSONInput();
      case "birthCity":
        return renderCityJSONInput();
      case "phone":
        return renderPhoneNumberInput();
      case "email":
        return renderEmailInput();
      case "button":
        return renderButton();
      default:
        return renderDefaultInput();
    }
  };

  return (
    <Stack spacing={2} width="100%">
      <InputGroup
        display="flex"
        flexDirection={{ base: "column", md: "row" }}
        flexWrap="wrap"
        alignItems="center"
        p="0.5"
        width="100%"
      >
        <Box
          flex={{ base: "100%", md: "15%" }}
          textAlign="left"
          fontWeight="bold"
        >
          {label}
        </Box>
        <Box flex={{ base: "100%", md: "85%" }} width="100%">
          {renderComponent()}

          {showDescriptions && description && (
            <>
              <HStack spacing={2} mt={2} alignItems="center">
                <Text fontSize="sm" color="gray.500">
                  Description
                </Text>
                <IconButton
                  icon={
                    isDescriptionOpen ? <ChevronUpIcon /> : <ChevronDownIcon />
                  }
                  size="xs"
                  aria-label="Afficher/masquer description"
                  onClick={() => setIsDescriptionOpen((prev) => !prev)}
                  variant="ghost"
                />
              </HStack>
              <Collapse in={isDescriptionOpen && !!description} animateOpacity>
                <Alert
                  status={
                    descriptionVariant === "error"
                      ? "error"
                      : descriptionVariant === "warning"
                        ? "warning"
                        : descriptionVariant === "success"
                          ? "success"
                          : "info"
                  }
                  mt={2}
                  borderRadius="md"
                  fontSize="sm"
                  variant="subtle"
                >
                  <AlertIcon />
                  {typeof description === "string" ? (
                    <AlertDescription
                      as="div"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(description) }}
                    />
                  ) : (
                    <AlertDescription as="div">{description}</AlertDescription>
                  )}
                </Alert>
              </Collapse>
            </>
          )}
        </Box>
      </InputGroup>
    </Stack>
  );
};

export default MyInput;
