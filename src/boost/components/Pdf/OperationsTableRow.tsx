import { Text, View } from "@react-pdf/renderer";
import Operation from "../../entities/operations";
import styles from "./OperationsStyles";

interface Props {
  operations: Operation[];
}
const OperationsTableRow = ({ operations }: Props) => {
  const rows = operations.map((operation) => (
    <View style={styles.row} key={operation.id}>
      <Text style={styles.description}>{operation.descriptionOperation}</Text>
      <Text style={styles.categorie}>{operation.categorieOperation}</Text>
      <Text style={styles.mnt}>
        {operation.montantOperation}
        {" €"}
      </Text>
      <Text style={styles.mntBoost}>
        {operation.montantBoost.toFixed(2)}
        {" €"}
      </Text>
    </View>
  ));
  return <>{rows}</>;
};

export default OperationsTableRow;
