import { Font, StyleSheet } from "@react-pdf/renderer";
Font.register({
  family: "Oswald",
  src: "https://fonts.gstatic.com/s/oswald/v13/Y_TKV6o8WovbUd3m_X9aAA.ttf",
});
Font.register({
  family: "Roboto",
  src: "https://fonts.gstatic.com/s/roboto/v16/zN7GBFwfMP4uA6AR0HCoLQ.ttf",
});

const borderColor = "red";
const styles = StyleSheet.create({
  page: {
    // fontFamily: "Helvetica-Bold",
    fontFamily: "Roboto",
    fontSize: 11,
    paddingTop: 30,
    paddingLeft: 60,
    paddingRight: 60,
    lineHeight: 1.5,
    flexDirection: "column",
  },
  body: {
    paddingTop: 35,
    paddingBottom: 65,
    paddingHorizontal: 35,
  },
  text: {
    margin: 12,
    fontSize: 14,
    textAlign: "justify",
    fontFamily: "Oswald",
  },
  textDescription: {
    width: "50%",
    margin: 12,
    fontSize: 14,
    color: "white",
    textAlign: "justify",
    fontFamily: "Oswald",
    borderRightColor: borderColor,
    borderRightWidth: 1,
  },
  textCategorie: {
    width: "20%",
    margin: 12,
    fontSize: 14,
    color: "white",
    textAlign: "justify",
    fontFamily: "Oswald",
    borderRightColor: borderColor,
    borderRightWidth: 1,
  },

  textMontant: {
    width: "20%",
    margin: 12,
    fontSize: 14,
    color: "white",
    borderRightColor: borderColor,
    borderRightWidth: 1,
    fontFamily: "Oswald",
    textAlign: "right",
    paddingRight: 1,
  },

  description: {
    margin: 12,
    width: "50%",
    borderRightColor: borderColor,
    borderRightWidth: 1,
  },

  logo: {
    width: 200,
    height: 66,
    marginLeft: "auto",
    marginRight: "auto",
  },

  tableContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 24,
    borderWidth: 1,
    borderColor: borderColor,
  },
  container: {
    flexDirection: "row",
    fontFamily: "Oswald",
    borderBottomColor: borderColor,
    backgroundColor: borderColor,
    borderBottomWidth: 1,
    alignItems: "center",
    height: 24,
    textAlign: "center",
    flexGrow: 1,
  },
  titleContainer: {
    flexDirection: "row",
    marginTop: 0,
  },
  title: {
    fontSize: 20,
    textAlign: "center",
    fontFamily: "Oswald",
  },
  itemLeft: {
    fontSize: 12,
    textAlign: "left",
    marginLeft: 6,
    fontFamily: "Oswald",
  },

  categorie: {
    width: "20%",
    borderRightColor: borderColor,
    borderRightWidth: 1,
    paddingLeft: 8,
  },

  mnt: {
    width: "20%",
    borderRightColor: borderColor,
    borderRightWidth: 1,
    textAlign: "right",
    paddingRight: 8,
  },
  mntBoost: {
    width: "20%",
    borderRightColor: borderColor,
    borderRightWidth: 0,
    textAlign: "right",
    paddingRight: 8,
  },
  reportTitle: {
    color: borderColor,
    letterSpacing: 4,
    fontSize: 20,
    fontWeight: 200,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    fontFamily: "Oswald",
    borderBottomColor: borderColor,
    borderBottomWidth: 1,
    paddingLeft: 4,
    alignItems: "center",
    height: 24,
    fontSize: 12,
  },
  total: {
    width: "70%",
    textAlign: "right",
    paddingRight: 8,
  },
  image: {
    marginVertical: 15,
    marginHorizontal: 10,
    width: 150,
  },
  header: {
    fontSize: 12,
    marginBottom: 20,
    textAlign: "center",
    color: "grey",
  },
  author: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 40,
  },
  subtitle: {
    fontSize: 18,
    margin: 12,
    fontFamily: "Oswald",
  },
  pageNumber: {
    position: "absolute",
    fontSize: 12,
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "grey",
  },
});

export default styles;
