// src/hooks/useFormHandlers.ts
import { useCallback } from "react";
import { Event } from "../common/functions/functions";
import { useUnsavedChanges } from "../context/UnsavedChangesContext";

type FormHandlersProps<TForm> = {
  entityForm: TForm;
  setEntityForm: (updater: (prev: TForm) => TForm) => void;
  onSubmit: (form: TForm) => void;
};

// 🔹 utilitaire pour écrire dans un objet imbriqué (ex: "payment.paymentMethod")
function setDeepValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
) {
  const keys = path.split(".");
  const last = keys.pop()!;
  let current: Record<string, unknown> = obj;
  for (const key of keys) {
    if (current[key] === undefined || current[key] === null) {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }
  current[last] = value;
}

type FormTarget = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const useFormHandlers = <TForm extends Record<string, unknown>>({
  entityForm,
  setEntityForm,
  onSubmit,
}: FormHandlersProps<TForm>) => {
  const { setHasUnsavedChanges } = useUnsavedChanges();

  const handleChange = useCallback(
    (event: Event) => {
      const target = event.target as FormTarget;
      const { id, value, type, dataset } = target;
      let parsedValue: unknown = value;

      if (type === "number") {
        parsedValue = value ? Number(value) : null;
      } else if (type === "checkbox") {
        parsedValue =
          target instanceof HTMLInputElement ? target.checked : false;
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

      setEntityForm((prev) => {
        const copy = { ...prev } as Record<string, unknown>;
        if (id.includes(".")) {
          // 🔥 support des chemins imbriqués
          setDeepValue(copy, id, parsedValue);
        } else {
          copy[id] = parsedValue;
        }
        return copy as TForm;
      });
    },
    [setEntityForm, setHasUnsavedChanges],
  );

  const handleChangeRadio = useCallback(
    (id: string, value: string) => {
      setHasUnsavedChanges(true);
      setEntityForm((prev) => {
        const copy = { ...prev } as Record<string, unknown>;
        if (id.includes(".")) {
          setDeepValue(copy, id, value);
        } else {
          copy[id] = value;
        }
        return copy as TForm;
      });
    },
    [setEntityForm, setHasUnsavedChanges],
  );

  const handleChangeCheck = useCallback(
    (id: string, values: string[] | boolean) => {
      setHasUnsavedChanges(true);
      setEntityForm((prev) => {
        const copy = { ...prev } as Record<string, unknown>;
        if (id.includes(".")) {
          setDeepValue(copy, id, values);
        } else {
          copy[id] = values;
        }
        return copy as TForm;
      });
    },
    [setEntityForm, setHasUnsavedChanges],
  );

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSubmit(entityForm);
      setHasUnsavedChanges(false); // reset après enregistrement
    },
    [entityForm, onSubmit, setHasUnsavedChanges],
  );

  return {
    handleChange,
    handleChangeRadio,
    handleChangeCheck,
    handleSubmit,
  };
};

export default useFormHandlers;
