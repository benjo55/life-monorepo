// src/life/hooks/useFormHandlers.ts
import { useCallback } from "react";
import { Event } from "../../common/functions/functions";
import { useUnsavedChanges } from "../context/UnsavedChangesContext";

type FormHandlersProps<TForm> = {
  entityForm: TForm;
  setEntityForm: (updater: (prev: TForm) => TForm) => void;
  onSubmit: (form: TForm) => void;
};

// 🔹 utilitaire pour écrire dans un objet imbriqué (ex: "payment.paymentMethod")
function setDeepValue(obj: any, path: string, value: any) {
  const keys = path.split(".");
  const last = keys.pop()!;
  let current = obj;
  for (const key of keys) {
    if (current[key] === undefined || current[key] === null) {
      current[key] = {};
    }
    current = current[key];
  }
  current[last] = value;
}

const useFormHandlers = <TForm>({
  entityForm,
  setEntityForm,
  onSubmit,
}: FormHandlersProps<TForm>) => {
  const { setHasUnsavedChanges } = useUnsavedChanges();

  const handleChange = useCallback(
    (event: Event) => {
      const { id, value, type, dataset, checked } = event.target as any;
      let parsedValue: any = value;

      if (type === "number") {
        parsedValue = value ? Number(value) : null;
      } else if (type === "checkbox") {
        parsedValue = checked;
      } else if (type === "select-one") {
        // 🔹 Vérifier le data-value-type (inclus via MyInput.tsx)
        const vt = dataset?.valueType;
        if (vt === "number") {
          parsedValue = value ? Number(value) : null;
        }
      } else if (type === "date" || type === "datetime-local") {
        parsedValue = value ? new Date(value) : null;
      } else if (type === "addressGeoJSON") {
        try {
          const geoJSON = typeof value === "string" ? JSON.parse(value) : value;
          if (geoJSON && geoJSON.type === "Feature") {
            // ✅ On conserve le JSON complet en string
            parsedValue = JSON.stringify(geoJSON);
          } else {
            parsedValue = "";
          }
        } catch {
          parsedValue = "";
        }
      }

      // On marque comme modifié même si la valeur est identique
      setHasUnsavedChanges(true);

      setEntityForm((prev: any) => {
        const copy = { ...prev };
        if (id.includes(".")) {
          // 🔥 support des chemins imbriqués
          setDeepValue(copy, id, parsedValue);
        } else {
          copy[id] = parsedValue;
        }
        return copy;
      });
    },
    [setEntityForm, setHasUnsavedChanges]
  );

  const handleChangeRadio = useCallback(
    (id: string, value: string) => {
      setHasUnsavedChanges(true);
      setEntityForm((prev: any) => {
        const copy = { ...prev };
        if (id.includes(".")) {
          setDeepValue(copy, id, value);
        } else {
          copy[id] = value;
        }
        return copy;
      });
    },
    [setEntityForm, setHasUnsavedChanges]
  );

  const handleChangeCheck = useCallback(
    (id: string, values: string[] | boolean) => {
      setHasUnsavedChanges(true);
      setEntityForm((prev: any) => {
        const copy = { ...prev };
        if (id.includes(".")) {
          setDeepValue(copy, id, values);
        } else {
          copy[id] = values;
        }
        return copy;
      });
    },
    [setEntityForm, setHasUnsavedChanges]
  );

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSubmit(entityForm);
      setHasUnsavedChanges(false); // reset après enregistrement
    },
    [entityForm, onSubmit, setHasUnsavedChanges]
  );

  return {
    handleChange,
    handleChangeRadio,
    handleChangeCheck,
    handleSubmit,
  };
};

export default useFormHandlers;
