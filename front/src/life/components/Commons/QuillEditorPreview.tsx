import { Box, Button, Divider, Textarea } from "@chakra-ui/react";
import { useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const QuillEditorPreview = () => {
  const [value, setValue] = useState(
    "<p><strong>Description</strong> initiale</p>"
  );
  const [preview, setPreview] = useState<string>("");

  const handleSave = () => {
    setPreview(value);
  };

  return (
    <Box>
      <ReactQuill theme="snow" value={value} onChange={setValue} />
      <Button onClick={handleSave} mt={4} colorScheme="teal">
        Enregistrer aperçu
      </Button>
      <Divider my={4} />

      <Textarea
        value={preview}
        isReadOnly
        fontSize="sm"
        height="150px"
        bg="gray.50"
        mb={4}
      />

      <Box
        p={4}
        border="1px solid #ccc"
        borderRadius="md"
        dangerouslySetInnerHTML={{ __html: preview }}
      />
    </Box>
  );
};

export default QuillEditorPreview;
