import { Text, View } from "@react-pdf/renderer";
import styles from "./OperationsStyles";

const OperationsTableHeader = () => (
  <View style={styles.container}>
    <Text style={styles.textDescription}>Description</Text>
    <Text style={styles.textCategorie}>Catégorie</Text>
    <Text style={styles.textMontant}>Montant</Text>
    <Text style={styles.textMontant}>Boost</Text>
  </View>
);

export default OperationsTableHeader;
