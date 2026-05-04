import { ContractForm } from "../../datas/dataContracts";
import Contract from "../../entities/Contract";
import ContractOption from "../../entities/ContractOption";
import Document from "../../entities/Document";
import Compartment from "../../entities/Compartment";

export const formatContractEntity = (
  id: number,
  form: ContractForm
): Contract => {
  const now = new Date();

  const withOptionalId = <T extends { id?: number }>(entity: T) => {
    if (!entity.id || entity.id <= 0) {
      const { id, ...rest } = entity;
      return rest as Omit<T, "id">;
    }
    return entity;
  };

  // 🔹 Format options
  const formattedOptions: ContractOption[] = (form.options || []).map((o) =>
    withOptionalId({
      id: o.id && o.id > 0 ? o.id : undefined,
      contractOptionTypeId: o.contractOptionTypeId,
      isActive: o.isActive ?? true,
      description: o.description ?? "",
      customParameters: o.customParameters ?? "",
      optionType: o.optionType ?? undefined,
    })
  ) as ContractOption[];

  // 🔹 Format documents
  const formattedDocuments: Document[] = (form.documents || []).map((doc) =>
    withOptionalId({
      id: doc.id ?? 0,
      fileName: doc.fileName,
      fileType: doc.fileType,
      url: doc.url,
      uploadedAt: doc.uploadedAt ?? now,
    })
  ) as Document[];

  // 🔹 Format compartiments
  let formattedCompartments: Compartment[] = (form.compartments || []).map(
    (c) => {
      return {
        id: c.id && c.id > 0 ? c.id : 0,
        contractId: id,
        label: c.label?.trim() ?? "Global",
        description: (c as any).description ?? "",
        managementMode: c.managementMode ?? "Libre",
        notes: c.notes ?? "",
        createdDate: (c as any).createdDate ?? now,
        updatedDate: now,
        currentValue: (c as any).currentValue ?? 0,
        isDefault: c.isDefault ?? false,
        supports: (c as any).supports ?? [],
      } as Compartment;
    }
  );

  // 🧹 Nettoyage et détection robustes
  const normalize = (s: string) => s.trim().toLowerCase();

  // ✅ Supprime tous les doublons "Global"
  const uniqueCompartmentsMap = new Map<string, Compartment>();
  for (const c of formattedCompartments) {
    const key = normalize(c.label);
    if (key === "global") {
      if (!uniqueCompartmentsMap.has("global")) {
        // premier global → on le garde
        c.isDefault = true;
        uniqueCompartmentsMap.set("global", c);
      }
    } else {
      uniqueCompartmentsMap.set(`${key}-${c.id}`, c);
    }
  }

  formattedCompartments = Array.from(uniqueCompartmentsMap.values());

  // ✅ Vérifie s’il y a un global restant, sinon on en crée un
  const hasGlobal = formattedCompartments.some(
    (c) => normalize(c.label) === "global"
  );

  if (!hasGlobal) {
    formattedCompartments.unshift({
      id: 0,
      contractId: id,
      label: "Global",
      description: "Compartiment principal automatique",
      managementMode: "Standard",
      notes: "Créé automatiquement côté back-end",
      createdDate: now,
      updatedDate: now,
      currentValue: 0,
      isDefault: true,
      supports: [],
    });
  } else {
    // ✅ le global reste toujours en premier
    formattedCompartments = formattedCompartments.sort((a, b) => {
      const aGlobal = normalize(a.label) === "global";
      const bGlobal = normalize(b.label) === "global";
      return aGlobal === bGlobal ? 0 : aGlobal ? -1 : 1;
    });
  }

  // 🔹 Construction finale du contrat
  return {
    id,
    contractNumber: form.contractNumber,
    contractLabel: form.contractLabel,
    contractType: form.contractType,
    status: form.status,
    dateSign: form.dateSign,
    dateEffect: form.dateEffect,
    dateMaturity: form.dateMaturity ?? undefined,
    postalAddress: form.postalAddress,
    taxAddress: form.taxAddress,
    currency: form.currency,
    personId: form.personId,
    insuredPersonIds: form.insuredPersonIds ?? [],
    isJointContract: form.isJointContract ?? false,
    initialPremium: form.initialPremium,
    totalPayments: form.totalPayments,
    currentValue: form.currentValue,
    redemptionValue: form.redemptionValue ?? undefined,
    paymentMode: form.paymentMode,
    scheduledPayment: form.scheduledPayment ?? undefined,
    productId: form.productId,
    beneficiaryClauseId: form.beneficiaryClauseId ?? 0,
    compartments: formattedCompartments,
    options: formattedOptions,
    documents: formattedDocuments,
    advisorComment: form.advisorComment ?? undefined,
    hasAlert: form.hasAlert ?? false,
    createdDate: form.createdDate ?? now,
    updatedDate: now,
    createdByUserId: form.createdByUserId ?? 0,
    lastModifiedByUserId: form.lastModifiedByUserId ?? 0,
    externalReference: form.externalReference ?? "",
    locked: form.locked ?? false,
  };
};