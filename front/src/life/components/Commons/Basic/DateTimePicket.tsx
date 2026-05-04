import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./DateTimePicker.css"; // 🚀 Import des styles personnalisés
import { fr } from "date-fns/locale";
import { Input, InputGroup, InputLeftAddon, Box } from "@chakra-ui/react";

interface DateTimePickerProps {
  id: string;
  label?: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  disabled?: boolean;
  placeholder?: string;
}

const DateTimePicker: React.FC<DateTimePickerProps> = ({
  id,
  label,
  value,
  onChange,
  disabled = false,
  placeholder = "",
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(value);

  const handleChange = (date: Date | null) => {
    setSelectedDate(date);
    onChange(date);
  };

  return (
    <InputGroup>
      {label && <InputLeftAddon>{label}</InputLeftAddon>}
      <Box width="100%">
        <DatePicker
          id={id}
          selected={selectedDate}
          onChange={handleChange}
          showTimeSelect
          timeFormat="HH:mm"
          timeIntervals={15}
          dateFormat="dd/MM/yyyy HH:mm"
          locale={fr}
          placeholderText={placeholder}
          disabled={disabled}
          className="custom-datepicker"
          popperClassName="custom-datepicker-popper"
          customInput={
            <Input
              disabled={disabled}
              placeholder={placeholder}
              value={
                selectedDate
                  ? selectedDate.toLocaleString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""
              }
              readOnly
            />
          }
        />
      </Box>
    </InputGroup>
  );
};

export default DateTimePicker;
