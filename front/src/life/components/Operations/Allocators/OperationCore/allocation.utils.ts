export function cloneCompartments<
  TSupport,
  TCompartment extends { supports: TSupport[] },
>(compartments: TCompartment[]): TCompartment[] {
  return compartments.map((c) => ({
    ...c,
    supports: c.supports.map((s) => ({ ...s })),
  }));
}
