import { Document, Image, Page, PDFViewer, Text } from "@react-pdf/renderer";
import Logo from "../../../assets/images/APICIL_EPARGNE.png";
import useStoreBoost from "../../storeBoost";
import OperationsConditionsGenerales from "./OperationsConditionsGenerales";
import OperationsItemsTable from "./OperationsItemsTable";
import styles from "./OperationsStyles";
import OperationsTitle from "./OperationsTitle";

const OperationsPdf = () => {
  const collecte = useStoreBoost((s) => s.collecte);
  const operations = useStoreBoost((s) => s.operations);
  return (
    <>
      <PDFViewer width={"100%"} height={"800px"}>
        <Document>
          <Page style={styles.body}>
            <Image style={styles.image} src={Logo} />
            <Text style={styles.header} fixed></Text>
            <Text style={styles.title}>{collecte.descriptionCollecte}</Text>
            <Text style={styles.title}>Votre simulation de surplus de PB</Text>
            <Text style={styles.author}>
              Client : {collecte.prenomClient} {collecte.nomClient}
            </Text>

            <OperationsTitle title="Campagnes de collecte" />

            <Text style={styles.itemLeft}>
              Campagne 2ème semestre : taux {collecte.tauxCollecte2}
            </Text>
            <Text style={styles.itemLeft}>
              Campagne 1er semestre : taux {collecte.tauxCollecte1}
            </Text>

            <OperationsTitle title="Liste des Opérations" />
            <OperationsItemsTable operations={operations} />
            <OperationsConditionsGenerales nbPrincipes={5} />

            <Text
              style={styles.pageNumber}
              render={({ pageNumber, totalPages }) =>
                `${pageNumber} / ${totalPages}`
              }
              fixed
            />
          </Page>
        </Document>
      </PDFViewer>
    </>
  );
};

export default OperationsPdf;
