import { Box } from "@chakra-ui/react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatEuro } from "../../../functions/functions";

type SupportLike = {
  supportId: number;
  support?: { label?: string | null };
  currentAmount?: number;
};

type PieClickData = {
  payload?: { supportId?: number };
};

interface Props {
  supports: SupportLike[];
  colors: string[];
  total: number;
  onClick: (data: PieClickData) => void;
}

const ContractAllocationChart = ({ supports, colors, onClick }: Props) => {
  return (
    <Box w="100%" h="300px">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={supports.map((s) => ({
              name: s.support?.label,
              value: s.currentAmount,
              supportId: s.supportId,
            }))}
            dataKey="value"
            onClick={onClick}
          >
            {supports.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Pie>

          <Tooltip formatter={(v) => formatEuro(Number(v))} />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default ContractAllocationChart;
