import { Flex, useColorMode } from "@chakra-ui/react";
import { useState, useMemo } from "react";
import DataTable, { createTheme } from "react-data-table-component";
import CustomContainer from "../../../life/components/Commons/Basic/CustomContainer";
import dataJSON from "../../datas/UC.json";
import Search from "./Search";

// ✅ Création du thème clair et sombre dynamiquement
createTheme(
  "themeLight",
  {
    text: { primary: "#000000", secondary: "#333333" },
    background: { default: "#ffffff" },
    context: { background: "#e3e3e3", text: "#000000" },
    divider: { default: "#dcdcdc" },
    action: {
      button: "rgba(0,0,0,.54)",
      hover: "rgba(0,0,0,.08)",
      disabled: "rgba(0,0,0,.12)",
    },
  },
  "light"
);

createTheme(
  "themeDark",
  {
    text: { primary: "#ffffff", secondary: "#b8b8b8" },
    background: { default: "#1a202c" },
    context: { background: "#2d3748", text: "#ffffff" },
    divider: { default: "#4a5568" },
    action: {
      button: "rgba(255,255,255,.54)",
      hover: "rgba(255,255,255,.08)",
      disabled: "rgba(255,255,255,.12)",
    },
  },
  "dark"
);

const paginationComponentOptions = {
  selectAllRowsItem: true,
  rowsPerPageText: "Nombre de lignes par page :",
  rangeSeparatorText: "de",
  selectAllRowsItemText: "Tous",
};

interface UC {
  societe: string;
  codeISIN: string;
  UC: string;
  perfBrute: number;
  fraisActif: number;
  perfNette: number;
}

const Table = () => {
  const { colorMode } = useColorMode(); // ✅ Détecte le mode clair/sombre
  const [data, setData] = useState(dataJSON);

  const tableCustomStyles = {
    headRow: {
      style: { fontWeight: 600, fontSize: "14px" },
    },
    columns: { style: { width: "fit-content" } },
    rows: {
      style: { fontWeight: 600, fontSize: "14px" },
    },
    pagination: {
      style: {
        backgroundColor: colorMode === "dark" ? "#1a202c" : "#ffffff", // Fond selon le mode
        color: colorMode === "dark" ? "#ffffff" : "#000000", // Texte lisible
        borderTop: `1px solid ${colorMode === "dark" ? "#4a5568" : "#dcdcdc"}`,
      },
      pageButtonsStyle: {
        color: colorMode === "dark" ? "#ffffff" : "#000000",
      },
    },
    paginationSelect: {
      style: {
        backgroundColor: colorMode === "dark" ? "#2d3748" : "#ffffff", // Fond selon le mode
        color: colorMode === "dark" ? "#ffffff" : "#000000", // Texte lisible
        border: `1px solid ${colorMode === "dark" ? "#4a5568" : "#dcdcdc"}`,
        padding: "5px",
        borderRadius: "5px",
      },
    },
  };

  // ✅ Utilisation de useMemo pour éviter de recalculer les colonnes
  const columns = useMemo(
    () => [
      {
        name: "Société",
        selector: (row: UC) => row.societe,
        sortable: true,
        wrap: true,
      },
      {
        name: "Code ISIN",
        selector: (row: UC) => row.codeISIN,
        sortable: true,
      },
      { name: "UC", selector: (row: UC) => row.UC, sortable: true, wrap: true },
      {
        name: "Performance Brute",
        selector: (row: UC) => row.perfBrute,
        sortable: true,
        width: "10%",
      },
      {
        name: "Frais (dont quotité)",
        selector: (row: UC) => row.fraisActif,
        sortable: true,
        width: "10%",
      },
      {
        name: "Performance Nette",
        selector: (row: UC) => row.perfNette,
        sortable: true,
        width: "10%",
      },
    ],
    []
  );

  // ✅ Optimisation de la recherche avec toLowerCase() et includes()
  const handleSearch = (searchValue: string) => {
    if (!searchValue) {
      setData(dataJSON);
      return;
    }

    const filteredData = dataJSON.filter((row: UC) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(searchValue.toLowerCase())
      )
    );

    setData(filteredData);
  };

  return (
    <>
      <Flex>
        <Search handleSearch={handleSearch} />
      </Flex>
      <CustomContainer>
        <DataTable
          columns={columns}
          data={data}
          fixedHeader
          responsive
          pagination
          highlightOnHover
          paginationComponentOptions={paginationComponentOptions}
          striped
          noDataComponent="Pas de données"
          theme={colorMode === "dark" ? "themeDark" : "themeLight"}
          customStyles={tableCustomStyles}
        />
      </CustomContainer>
    </>
  );
};

export default Table;
