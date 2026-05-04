import ReactQuill from "react-quill";
import { FieldDescriptionForm } from "../../datas/dataFieldDescriptions";
import FieldDescription from "../../entities/FieldDescription";
import { FormProps } from "../Commons/interfaces";
import { Action } from "../../services/constants";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["blockquote", "code-block"],
    ["link", "image"], // <-- ici le bouton image !
    ["clean"],
  ],
};

export const generateFieldDescriptionFieldsRead = (
  entity: FieldDescription
): FormProps["fields"] => [
  {
    id: "entityName",
    label: "Entité",
    placeholder: "Nom de l'entité",
    value: entity.entityName,
  },
  {
    id: "fieldName",
    label: "Champ",
    placeholder: "Nom du champ",
    value: entity.fieldName,
  },
  {
    id: "description",
    label: "Description",
    placeholder: "Description (HTML ou texte enrichi)",
    type: "richtext",
    value: entity.description,
  },
];

export const generateFieldDescriptionFieldsEdit = (
  entityForm: FieldDescriptionForm,
  setEntityForm: (form: FieldDescriptionForm) => void,
  action: Action
): FormProps["fields"] => {
  return [
    {
      id: "entityName",
      label: "Entité",
      placeholder: "Nom de l'entité",
      value: entityForm.entityName,
      disabled: action !== Action.Create,
    },
    {
      id: "fieldName",
      label: "Champ",
      placeholder: "Nom du champ",
      value: entityForm.fieldName,
      disabled: action !== Action.Create,
    },
    {
      id: "description",
      label: "Description",
      type: "react",
      value: (
        <ReactQuill
          theme="snow"
          value={entityForm.description ?? ""}
          onChange={(value) => {
            setEntityForm({
              ...entityForm,
              description: value,
            });
          }}
          modules={quillModules}
        />
      ),
      description:
        "Ce champ est destiné à fournir des informations supplémentaires sur le champ sélectionné.",
      descriptionVariant: "info",
    },
  ];
};
