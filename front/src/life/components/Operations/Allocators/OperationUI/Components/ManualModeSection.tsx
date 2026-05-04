import { BaseSupportLine } from "../../OperationCore/operation.types";

interface Props<TSupportLine> {
  state: {
    compartments: {
      compartmentId: number;
      supports: TSupportLine[];
    }[];
  };
  selectedCompartmentId?: number;
  onManualChange: (supportId: number, weight: number) => void;
}

function ManualModeSection<TSupport extends BaseSupportLine>({
  state,
  onManualChange,
}: Props<TSupport>) {
  return (
    <>
      {state.compartments.map((comp) =>
        comp.supports.map((support) => (
          <div key={`${comp.compartmentId}-${support.supportId}`}>
            <input
              type="number"
              value={support.newWeight}
              onChange={(e) =>
                onManualChange(support.supportId, Number(e.target.value) || 0)
              }
            />
          </div>
        )),
      )}
    </>
  );
}

export default ManualModeSection;
