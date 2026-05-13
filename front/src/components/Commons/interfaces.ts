import React, { ReactNode } from "react";
import { Event } from "../../common/functions/functions";
import { Action } from "../../services/constants";

export type InputType =
  | "text"
  | "textarea"
  | "richtext"
  | "datetime-local"
  | "number"
  | "radio"
  | "checkbox"
  | "singlecheck"
  | "typeahead"
  | "address"
  | "addressGeoJSON"
  | "birthCity"
  | "react"
  | "boolean"
  | "select"
  | "email"
  | "password"
  | "file"
  | "button"
  | "typeahead-multi"
  | "supports-editor"
  | "options-editor"
  | "documents-uploader"
  | "phone";

export interface GeoJSONFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    label: string;
    housenumber?: string;
    postcode?: string;
    citycode?: string;
    city?: string;
    street?: string;
  };
}

export interface CityJson {
  code: string;
  uri: string;
  type: string;
  dateCreation: string;
  intituleSansArticle: string;
  typeArticle: string;
  intitule: string;
}

export interface Field<T> extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "type" | "value" | "onChange"
> {
  id: string;
  label: string | React.ReactNode;
  disabled?: boolean;
  readonly?: boolean;
  hidden?: boolean;
  type?: InputType;
  placeholder?: string;
  value?:
    | T
    | string
    | number
    | boolean
    | ReactNode
    | React.ReactElement
    | Iterable<React.ReactNode>
    | React.ReactPortal
    | readonly string[]
    | Date
    | GeoJSONFeature
    | CityJson
    | undefined;
  // Nouveau champ pour sélectionner une propriété à afficher
  displayProperty?: string;
  // Nouveau champ pour accéder à des sous-propriétés complexes
  nestedProperty?: string;
  link?: string;
  items?: { value: string | number; label: React.ReactNode }[] | string[];
  valueType?: "string" | "number";
  renderItemLabel?: (value: string | number) => React.ReactNode;
  name?: string;
  apiEndpoint?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement> | Event) => void;
  onChangeRadio?: (value: string) => void;
  onChangeCheck?: (values: string[]) => void;
  handleClick?: (entity?: T) => void;
  onSelectTypeahead?: (item: T | undefined) => void;
  renderTypeahead?: (item: T) => React.ReactNode;
  onBeforeNavigate?: () => void;
  selectedItem?: string;
  action?: Action;
  group?: string;
  entity?: T;
  description?: string | React.ReactNode;
  descriptionVariant?: "info" | "warning" | "error" | "success";
  showDescriptions?: boolean;
  highlightBorder?: boolean; // ✅ nouvelle propriété pour bord épais
}

export interface FormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fields: Field<any>[];
  defaultOpenGroup?: string;
}

export interface BaseEntity {
  id: number;
  [key: string]: React.ReactNode;
}
