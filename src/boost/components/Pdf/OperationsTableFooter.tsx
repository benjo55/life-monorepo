import { Text, View } from "@react-pdf/renderer";
import Operation from "../../entities/operations";
import styles from "./OperationsStyles";

interface Props {
  operations: Operation[];
}
const OperationsTableFooter = ({ operations }: Props) => {
  const totalOperations = operations
    .map((operation) => operation.montantOperation)
    .reduce((accumulator, currentValue) => accumulator + currentValue, 0);
  const totalBoost = operations
    .map((operation) => operation.montantBoost)
    .reduce((accumulator, currentValue) => accumulator + currentValue, 0);
  return (
    <View style={styles.row}>
      <Text style={styles.total}>TOTAL</Text>
      <Text style={styles.mnt}>
        {Number.parseFloat(totalOperations.toString()).toFixed(2)}
        {" €"}
      </Text>
      <Text style={styles.mntBoost}>
        {Number.parseFloat(totalBoost.toString()).toFixed(2)}
        {" €"}
      </Text>
    </View>
  );
};

export default OperationsTableFooter;
