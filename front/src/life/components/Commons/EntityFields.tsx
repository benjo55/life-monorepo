import { Box, FormControl, FormLabel, Input, Link } from "@chakra-ui/react";

interface FieldProps {
  id: string;
  label: string;
  value: string | React.ReactNode;
  type?: string;
  placeholder?: string;
  link?: string;
  onBeforeNavigate?: () => void;
}

const EntityFields = ({ fields }: { fields: FieldProps[] }) => (
  <Box as="section" mb={4}>
    {fields.map(
      ({ id, label, value, type, placeholder, link, onBeforeNavigate }) => (
        <FormControl key={id} id={id} mb={4}>
          <FormLabel>{label}</FormLabel>
          {type === "link" ? (
            <Link
              href={link}
              color="blue.500"
              onClick={(e) => {
                e.preventDefault();
                if (onBeforeNavigate) onBeforeNavigate();
              }}
              _hover={{ textDecoration: "underline" }}
            >
              {value}
            </Link>
          ) : (
            <Input
              type={type || "text"}
              placeholder={placeholder || label}
              defaultValue={String(value)}
              isReadOnly
              variant="filled"
            />
          )}
        </FormControl>
      )
    )}
  </Box>
);

export default EntityFields;
