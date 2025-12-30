import React from "react";
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "react-vertical-timeline-component";
import "react-vertical-timeline-component/style.min.css";
import useEntityHistory from "../../hooks/useEntityHistory";
import { EntityHistory } from "../../entities/EntityHistory";
import {
  UserCircle2,
  FilePlus2,
  Users,
  AtSign,
  Phone,
  MapPin,
} from "lucide-react";
import { useColorModeValue } from "@chakra-ui/react";

type Props = {
  entityName: string;
  entityId: number;
  history?: EntityHistory[];
  valueFormatter?: (
    propertyName: string,
    value: string | null
  ) => React.ReactNode;
};

const getEventIcon = (propertyName: string): React.ReactElement => {
  if (propertyName.toLowerCase().includes("email")) return <AtSign size={20} />;
  if (propertyName.toLowerCase().includes("phone")) return <Phone size={20} />;
  if (propertyName === "Ajouté comme bénéficiaire") return <Users size={20} />;
  if (propertyName === "Contrat créé") return <FilePlus2 size={20} />;
  if (propertyName.toLowerCase().includes("address"))
    return <MapPin size={20} />;
  return <UserCircle2 size={20} />;
};

const formatDate = (date: Date) =>
  new Date(date).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const EntityHistoryTimeline: React.FC<Props> = ({
  entityName,
  entityId,
  history: injectedHistory,
  valueFormatter,
}) => {
  const {
    data: fetchedHistory,
    isLoading,
    error,
  } = useEntityHistory(entityName, entityId);

  const history = injectedHistory ?? fetchedHistory;

  if (isLoading) return <div>Chargement de l'historique…</div>;
  if (error) return <div>Erreur lors du chargement de l'historique.</div>;
  if (!history || history.length === 0)
    return <div>Aucune évolution enregistrée.</div>;

  console.log(history);

  const userColor = useColorModeValue("#1976d2", "#90caf9"); // bleu en clair, bleu clair en sombre
  const detailsColor = useColorModeValue("#555", "#d5d5d5");

  return (
    <VerticalTimeline>
      {history
        .sort(
          (a, b) =>
            new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
        )
        .map((item) => (
          <VerticalTimelineElement
            key={item.id}
            date={formatDate(item.modifiedAt)}
            icon={getEventIcon(item.propertyName)}
            iconStyle={{ background: "#1976d2", color: "#fff" }}
          >
            <h4>
              <span style={{ fontWeight: 500, color: userColor }}>
                {String(item.modifiedBy)}
              </span>{" "}
              <span style={{ color: detailsColor, fontWeight: 300 }}>
                : modification de <b>{item.propertyName}</b>
              </span>
            </h4>
            <div style={{ fontSize: "0.95em", marginTop: 6 }}>
              <span style={{ color: "#b23c17" }}>
                <s>
                  {valueFormatter
                    ? valueFormatter(item.propertyName, item.oldValue)
                    : item.oldValue ?? "(vide)"}
                </s>
              </span>{" "}
              <span style={{ fontWeight: "bold", margin: "0 6px" }}>→</span>{" "}
              <span style={{ color: "#388e3c" }}>
                {valueFormatter
                  ? valueFormatter(item.propertyName, item.newValue)
                  : item.newValue ?? "(vide)"}
              </span>
            </div>
          </VerticalTimelineElement>
        ))}
    </VerticalTimeline>
  );
};

export default EntityHistoryTimeline;
