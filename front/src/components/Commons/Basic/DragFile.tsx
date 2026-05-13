import React, { useState } from "react";
import "../sandbox/css/AppTest.css";
import { Box } from "@chakra-ui/react";

const DragFile: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];

    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    console.log(imageSrc);
  };

  return (
    <>
      <Box
        className="drop-zone"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {imageSrc ? (
          <img src={imageSrc} alt="Dropped" />
        ) : (
          <p>Glisser une image ici</p>
        )}
      </Box>
    </>
  );
};

export default DragFile;
