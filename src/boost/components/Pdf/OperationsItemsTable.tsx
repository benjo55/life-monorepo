import { View } from "@react-pdf/renderer";
import OperationsTableHeader from "./OperationsTableHeader";
import OperationsTableRow from "./OperationsTableRow";
import OperationsTableFooter from "./OperationsTableFooter";
import Operation from "../../entities/operations";
import styles from "./OperationsStyles";

interface Props {
  operations: Operation[];
}
const OperationsItemsTable = ({ operations }: Props) => (
  <View style={styles.tableContainer}>
    <OperationsTableHeader />
    <OperationsTableRow operations={operations} />
    <OperationsTableFooter operations={operations} />
  </View>
);

export default OperationsItemsTable;
