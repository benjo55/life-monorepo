import { Text, View } from "@react-pdf/renderer";
import styles from "./OperationsStyles";

interface Props {
  title: string;
}
const OperationsTitle = ({ title }: Props) => (
  <View style={styles.titleContainer}>
    <Text style={styles.title}>{title}</Text>
  </View>
);

export default OperationsTitle;
