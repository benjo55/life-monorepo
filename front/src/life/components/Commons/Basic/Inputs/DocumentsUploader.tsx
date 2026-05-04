import { Box, Button, HStack, Input, Stack, Text } from "@chakra-ui/react";
import React, { useRef } from "react";
import Document from "../../../../entities/Document";

interface DocumentsUploaderProps {
  value: Document[];
  onChange: (docs: Document[]) => void;
}

const DocumentsUploader: React.FC<DocumentsUploaderProps> = ({
  value,
  onChange,
}) => {
  const fileInput = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newDocs: Document[] = [];
    Array.from(files).forEach((file) => {
      newDocs.push({
        id: Date.now() + Math.random(),
        fileName: file.name,
        fileType: file.type,
        url: URL.createObjectURL(file),
        uploadedAt: new Date(),
      });
    });
    onChange([...value, ...newDocs]);
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleRemove = (id: number) => {
    onChange(value.filter((d) => d.id !== id));
  };

  return (
    <Box>
      <Input
        type="file"
        multiple
        ref={fileInput}
        onChange={handleFileChange}
        mb={2}
      />
      <Stack>
        {value.map((doc) => (
          <HStack key={doc.id}>
            <Text flex="1">{doc.fileName}</Text>
            <Button
              size="xs"
              colorScheme="red"
              onClick={() => handleRemove(doc.id)}
            >
              Supprimer
            </Button>
          </HStack>
        ))}
      </Stack>
    </Box>
  );
};

export default DocumentsUploader;
