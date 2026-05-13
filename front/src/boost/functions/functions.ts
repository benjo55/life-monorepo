import { ChangeEvent } from "react";
import Collecte from "../entities/collecte";
import Operation from "../entities/operations";
import { CollecteForm } from "../components/Collecte/EditableCollecte";
import { OperationForm } from "../components/Operations/OperationForm";
import { toast } from "react-toastify";

const miAnnee = new Date("2025-06-30");
const finAnnee = new Date("2025-12-31");

function deltaQuantieme(date1: Date, date2: Date) {
  return Math.ceil((date2.getTime() - date1.getTime()) / (24 * 3600 * 1000));
}

function semestre(dateOperation: Date) {
  return dateInSemestre(dateOperation, 1) ? 1 : 2;
}

function dateInSemestre(dateOperation: Date, semestre: 1 | 2) {
  return semestre === 1 ? dateOperation <= miAnnee : dateOperation > miAnnee;
}

function eligible(
  operations: Operation[],
  date: Date,
  montant: number,
  semestre: 1 | 2,
) {
  let montantEligible: number = 0;
  const sommeS1 = operations.reduce(
    (acc, operation) => operation.eligibleS1 + acc,
    0,
  );
  const sommeS2 = operations.reduce(
    (acc, operation) => operation.eligibleS2 + acc,
    0,
  );
  if (montant > 0 && dateInSemestre(date, semestre)) {
    montantEligible = montant;
  } else if (semestre === 1) {
    montantEligible = Math.min(0, Math.max(montant, -sommeS1));
  } else {
    montantEligible = Math.min(
      0,
      Math.max(montant, -sommeS1 - sommeS2) -
        eligible(operations, date, montant, 1),
    );
  }
  return montantEligible;
}

function calculBoost(
  collecte: Collecte,
  date: Date,
  eligibleS1: number,
  eligibleS2: number,
): number {
  const deltaQ = deltaQuantieme(date, finAnnee);

  const boost: number =
    (deltaQ / 365) *
    (eligibleS1 * collecte.tauxCollecte1 + eligibleS2 * collecte.tauxCollecte2);

  return boost;
}

function recalculBoosts(collecte: Collecte, operations: Operation[]) {
  const myOperations: Operation[] = [...operations].sort(function (
    d1: Operation,
    d2: Operation,
  ) {
    return d1.dateOperation.getTime() - d2.dateOperation.getTime();
  });

  for (let i = 0; i < myOperations.length; i++) {
    const lastOperations: Operation[] = myOperations.slice(0, i);

    const copyMyOperation = [...lastOperations];
    myOperations[i].eligibleS1 = eligible(
      copyMyOperation,
      myOperations[i].dateOperation,
      myOperations[i].montantOperation,
      1,
    );
    myOperations[i].eligibleS2 = eligible(
      copyMyOperation,
      myOperations[i].dateOperation,
      myOperations[i].montantOperation,
      2,
    );
    myOperations[i].montantBoost = calculBoost(
      collecte,
      myOperations[i].dateOperation,
      myOperations[i].eligibleS1,
      myOperations[i].eligibleS2,
    );
  }
}

function handleChange(
  event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>,
  form: CollecteForm | OperationForm,
  updateFunction: (form: CollecteForm | OperationForm) => void,
) {
  let value: string | number | Date = event.target.value;
  switch (event.target.type) {
    case "date":
      value = new Date(event.target.value);
      break;
    case "text":
      value = event.target.value;
      break;
    case "number":
      value = +event.target.value;
      break;
    case "select-one":
      value = event.target.value;
      break;

    default:
      break;
  }

  updateFunction({ ...form, [event.target.id]: value });
}

function notifyOperation(libelle: string, operation?: Operation) {
  toast(
    libelle +
      operation?.categorieOperation +
      " de " +
      operation?.montantOperation +
      " €",
  );
}

export {
  miAnnee,
  finAnnee,
  deltaQuantieme,
  dateInSemestre,
  semestre,
  eligible,
  calculBoost,
  recalculBoosts,
  handleChange,
  notifyOperation,
};
