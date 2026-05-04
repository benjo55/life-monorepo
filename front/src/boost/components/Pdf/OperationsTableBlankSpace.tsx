import { Text, View } from "@react-pdf/renderer";
import styles from "./OperationsStyles";

interface Props {
  rowsCount: number;
}
const OperationsTableBlankSpace = ({ rowsCount }: Props) => {
  const blankRows = Array(rowsCount).fill(0);
  const rows = blankRows.map((i) => (
    <View style={styles.row} key={`BR${i}`}>
      <Text style={styles.description}>-</Text>
      <Text style={styles.categorie}>-</Text>
      <Text style={styles.mnt}>-</Text>
      <Text style={styles.mntBoost}>-</Text>
    </View>
  ));
  return <>{rows}</>;
};

export default OperationsTableBlankSpace;
