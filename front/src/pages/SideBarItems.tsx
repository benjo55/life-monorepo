import { AiOutlineDollar } from "react-icons/ai";
import { CiViewTable } from "react-icons/ci";
import {
  FaFileContract,
  FaProductHunt,
  FaCriticalRole,
  FaLifeRing,
  FaUserGraduate,
  FaMap,
  FaBalanceScale,
} from "react-icons/fa";
import { FaPersonHiking } from "react-icons/fa6";
import { FcSalesPerformance } from "react-icons/fc";
import { GiForwardField, GiLifeBar } from "react-icons/gi";
import { IoSettings } from "react-icons/io5";
import {
  MdOutlinePerson,
  MdOutlineBrandingWatermark,
  MdSwapHoriz, // 🔹 Icône pour Opérations
} from "react-icons/md";
import { ENDPOINTS } from "../services/constants";

export const sideBarItems = [
  {
    icon: MdOutlinePerson,
    color: "blue",
    label: "Personnes",
    route: "/persons",
    category: "Gestion des entités",
  },
  {
    icon: FaFileContract,
    color: "red",
    label: "Contrats",
    route: ENDPOINTS.CONTRACTS,
    category: "Gestion des entités",
  },
  {
    icon: MdSwapHoriz, // 🔹 Icône opérations
    color: "orange",
    label: "Opérations",
    route: ENDPOINTS.OPERATIONS,
    category: "Gestion des entités",
  },
  {
    icon: GiForwardField,
    color: "green",
    label: "Desc. champs",
    route: ENDPOINTS.FIELDDESCRIPTIONS,
    category: "Administration",
  },
  {
    icon: FaProductHunt,
    color: "green",
    label: "Produits",
    route: ENDPOINTS.PRODUCTS,
    category: "Gestion des entités",
  },
  {
    icon: MdOutlineBrandingWatermark,
    color: "green",
    label: "Marques",
    route: ENDPOINTS.BRANDS,
    category: "Gestion des entités",
  },
  {
    icon: FaCriticalRole,
    color: "green",
    label: "Roles",
    route: ENDPOINTS.ROLES,
    category: "Configuration",
  },
  {
    icon: FaPersonHiking,
    color: "red",
    label: "Permissions",
    route: ENDPOINTS.PERMISSIONS,
    category: "Configuration",
  },
  {
    icon: IoSettings,
    color: "red",
    label: "Paramétrages",
    route: "/",
    category: "Configuration",
  },
  {
    icon: IoSettings,
    color: "yellow",
    label: "Formulaire",
    route: "/appform",
    category: "Configuration",
  },
  {
    icon: FaLifeRing,
    color: "green",
    label: "Assureurs",
    route: ENDPOINTS.INSURERS,
    category: "Gestion des entités",
  },
  {
    icon: GiLifeBar,
    color: "blue",
    label: "Clauses bénéf.",
    route: ENDPOINTS.BENEFICIARYCLAUSES,
    category: "Gestion des entités",
  },
  {
    icon: AiOutlineDollar,
    color: "red",
    label: "Réf. Valeurs",
    route: ENDPOINTS.FINANCIALSUPPORTS,
    category: "Gestion des entités",
  },
  {
    icon: FaUserGraduate,
    color: "blue",
    label: "Simulateur Boost",
    route: "/simulator",
    category: "Outils & Simulation",
  },
  {
    icon: FaBalanceScale,
    color: "teal",
    label: "Fiscalité",
    route: "/taxProfiles",
    category: "Outils & Simulation",
  },
  {
    icon: FcSalesPerformance,
    color: "blue",
    label: "Réseaux de vente",
    route: "/salesNetworks",
    category: "Outils & Simulation",
  },
  {
    icon: FcSalesPerformance,
    color: "green",
    label: "Adresses",
    route: "/appAddress",
    category: "Autres",
  },
  {
    icon: FaMap,
    color: "blue",
    label: "Carte",
    route: "/appMap",
    category: "Outils & Simulation",
  },
  {
    icon: CiViewTable,
    color: "green",
    label: "Liste des UCs",
    route: "/tableUCs",
    category: "Autres",
  },
  {
    icon: CiViewTable,
    color: "green",
    label: "Iban",
    route: "/ibanValidation",
    category: "Autres",
  },
  {
    icon: CiViewTable,
    color: "yellow",
    label: "RolesPerm.",
    route: "/rolesPermissions",
    category: "Configuration",
  },
  {
    icon: CiViewTable,
    color: "red",
    label: "Dashboard",
    route: "/dashboard",
    category: "Outils & Simulation",
  },
  {
    icon: CiViewTable,
    color: "yellow",
    label: "Tanstack Table",
    route: "/tanstackTable",
    category: "Outils & Simulation",
  },
  {
    icon: FaMap,
    color: "blue",
    label: "Quill Editor",
    route: "/quillEditor",
    category: "Outils & Simulation",
  },
];
