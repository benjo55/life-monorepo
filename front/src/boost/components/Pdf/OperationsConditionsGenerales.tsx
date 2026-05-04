import { Text, View } from "@react-pdf/renderer";
import styles from "./OperationsStyles";
import { principes } from "../../datas/dataPrincipes";

interface Props {
  nbPrincipes: number;
}

const OperationsConditionsGenerales = ({ nbPrincipes }: Props) => (
  <>
    <Text style={styles.subtitle} break>
      Conditions générales de l'opération Boost
    </Text>

    <View
      style={{
        flexDirection: "column",
        width: "90%",
        fontFamily: "Oswald",
        textAlign: "justify",
        fontSize: 12,
      }}
    >
      {principes.map((principe) => (
        <View
          style={{ flexDirection: "row", marginBottom: 4 }}
          break={nbPrincipes === 8}
        >
          <Text style={{ color: "red", marginHorizontal: 8 }}>
            {"Principe " + `${principes.indexOf(principe) + 1}` + " : "}
          </Text>
          <Text style={{ marginHorizontal: 8 }}>{principe}</Text>
        </View>
      ))}
    </View>
  </>
);

export default OperationsConditionsGenerales;
